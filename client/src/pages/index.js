// client/src/pages/index.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { useRouter } from 'next/router'; // Import Router
import { 
  Search, ShoppingCart, Plus, Minus, Trash2, 
  CreditCard, LayoutDashboard, Package, Coffee, LogOut, User 
} from 'lucide-react';

export default function CashierPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState('All');
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState(false);
  
  // State User
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('');

  // --- 1. CEK LOGIN & FETCH DATA ---
  useEffect(() => {
    // Cek Token
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('username');
    const userRole = localStorage.getItem('role');

    if (!token) {
        router.push('/login'); // Wajib login dulu
    } else {
        setUsername(user);
        setRole(userRole);
        fetchData();
    }
  }, []);

  const handleLogout = () => {
    localStorage.clear(); // Hapus semua data sesi
    router.push('/login');
  };

  const fetchData = async () => {
    try {
      const [resProd, resCat] = await Promise.all([
        axios.get('http://localhost:5001/api/products'),
        axios.get('http://localhost:5001/api/categories')
      ]);
      setProducts(resProd.data);
      setCategories(resCat.data);
    } catch (error) {
      console.error("Gagal load data", error);
    }
  };

  // --- LOGIKA KERANJANG & SEARCH (SAMA SEPERTI SEBELUMNYA) ---
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    // Scan Barcode Logic
    const scannedProduct = products.find(p => p.barcode === val);
    if (scannedProduct) {
        if (scannedProduct.stock > 0) {
            addToCart(scannedProduct);
            setSearch(''); 
        } else {
            alert("Stok habis!");
            setSearch('');
        }
    }
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    const currentQty = existingItem ? existingItem.qty : 0;
    if (currentQty + 1 > product.stock) { alert("Stok habis bro!"); return; }
    setCart(prev => {
      if (existingItem) return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.qty + delta);
        const product = products.find(p => p.id === id);
        if (delta > 0 && newQty > product.stock) { alert("Stok mentok!"); return item; }
        return { ...item, qty: newQty };
      }
      return item;
    }).filter(item => item.qty > 0)); 
  };

  const calculateTotal = () => cart.reduce((total, item) => total + (item.price * item.qty), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
        const payload = {
            total: calculateTotal(),
            items: cart.map(item => ({ productId: item.id, qty: item.qty, subtotal: item.price * item.qty }))
        };
        await axios.post('http://localhost:5001/api/transactions', payload);
        alert("✅ Pembayaran Berhasil!");
        setCart([]); 
        fetchData(); 
    } catch (error) { console.error(error); alert("Gagal transaksi."); } finally { setLoading(false); }
  };

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCat === 'All' || (p.category && p.category.name === selectedCat);
    return matchSearch && matchCat;
  });

  return (
    <div className="flex h-screen bg-gray-100 font-sans overflow-hidden">
      
      {/* === BAGIAN KIRI: KATALOG === */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <div className="bg-white p-6 shadow-sm z-10 border-b border-gray-200">
            {/* HEADER ATAS: Logo & User Info */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                         {imgError ? <Coffee className="text-blue-600" size={32}/> : <img src="/logo.png" alt="Logo" className="h-10 w-auto object-contain" onError={() => setImgError(true)} />}
                        <span>ScreambleStore</span>
                    </h1>
                    <p className="text-gray-500 text-sm ml-11">Kasir Pintar & Cepat</p>
                </div>
                
                <div className="flex items-center gap-4">
                    {/* Info User */}
                    <div className="flex items-center gap-2 bg-blue-50 text-blue-800 px-3 py-1.5 rounded-lg border border-blue-100">
                        <User size={16}/>
                        <span className="font-bold text-sm capitalize">{username} ({role === 'admin' ? 'Owner' : 'Staff'})</span>
                    </div>

                    {/* Tombol Dashboard (HANYA MUNCUL JIKA ADMIN) */}
                    {role === 'admin' && (
                        <Link href="/admin" className="bg-gray-800 text-white px-4 py-2 rounded-lg font-semibold hover:bg-black transition flex items-center gap-2 text-sm shadow-lg">
                            <LayoutDashboard size={18}/> Dashboard
                        </Link>
                    )}

                    {/* Tombol Logout */}
                    <button onClick={handleLogout} className="bg-red-50 text-red-500 px-3 py-2 rounded-lg font-semibold hover:bg-red-100 transition border border-red-200" title="Keluar">
                        <LogOut size={18}/>
                    </button>
                </div>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                    <input type="text" placeholder="Cari nama atau Scan Barcode..." className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" value={search} onChange={handleSearchChange} autoFocus/>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    <button onClick={() => setSelectedCat('All')} className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition ${selectedCat === 'All' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}>Semua</button>
                    {categories.map(cat => (
                        <button key={cat.id} onClick={() => setSelectedCat(cat.name)} className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition ${selectedCat === cat.name ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}>{cat.name}</button>
                    ))}
                </div>
            </div>
        </div>

        {/* Grid Produk */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-100">
            {filteredProducts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400"><Package size={64} className="mb-4 opacity-50"/><p className="text-lg font-medium">Produk tidak ditemukan</p></div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredProducts.map(product => (
                        <div key={product.id} onClick={() => product.stock > 0 && addToCart(product)} className={`group bg-white rounded-2xl p-4 shadow-sm border border-gray-100 transition-all duration-200 ${product.stock > 0 ? 'hover:shadow-lg hover:-translate-y-1 cursor-pointer' : 'opacity-60 cursor-not-allowed grayscale'}`}>
                            <div className="h-32 bg-gray-50 rounded-xl mb-4 overflow-hidden relative flex items-center justify-center">
                                {product.image ? <img src={product.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <Package size={40} className="text-gray-300"/>}
                                {product.stock === 0 && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><span className="text-white font-bold text-sm bg-red-500 px-2 py-1 rounded">HABIS</span></div>}
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 line-clamp-1 flex items-center gap-1">{product.name}{product.size && <span className="text-[10px] bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded font-bold uppercase">{product.size}</span>}</h3>
                                <div className="flex justify-between items-end mt-2"><p className="text-blue-600 font-bold">Rp {product.price.toLocaleString('id-ID')}</p><p className="text-xs text-gray-500 font-medium bg-gray-100 px-2 py-1 rounded-lg">Stok: {product.stock}</p></div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>

      {/* === KERANJANG === */}
      <div className="w-96 bg-white shadow-2xl z-20 flex flex-col h-full border-l border-gray-200">
        <div className="p-6 border-b border-gray-100 bg-gray-50">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><ShoppingCart className="text-blue-600" /> Keranjang</h2>
            <p className="text-sm text-gray-500 mt-1">{cart.length} item dipilih</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {cart.length === 0 ? <div className="h-full flex flex-col items-center justify-center text-gray-300 space-y-4"><ShoppingCart size={64} className="opacity-20"/><p className="font-medium text-sm">Keranjang masih kosong</p></div> : cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">{item.image ? <img src={item.image} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center"><Package size={16} className="text-gray-400"/></div>}</div>
                    <div className="flex-1"><h4 className="font-bold text-gray-800 text-sm line-clamp-1 flex items-center gap-1">{item.name}{item.size && <span className="text-[10px] bg-gray-100 text-gray-500 px-1 py-0 rounded border border-gray-200">{item.size}</span>}</h4><p className="text-blue-600 text-xs font-semibold">Rp {item.price.toLocaleString('id-ID')}</p></div>
                    <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1"><button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm hover:bg-red-50 hover:text-red-500 transition">{item.qty === 1 ? <Trash2 size={12}/> : <Minus size={12}/>}</button><span className="text-sm font-bold w-4 text-center">{item.qty}</span><button onClick={() => updateQty(item.id, 1)} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm hover:bg-green-50 hover:text-green-500 transition"><Plus size={12}/></button></div>
                </div>
            ))}
        </div>
        <div className="p-6 bg-white border-t border-gray-100">
            <div className="flex justify-between items-center mb-4 text-gray-600"><span>Subtotal</span><span className="font-bold text-gray-800">Rp {calculateTotal().toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between items-center mb-6 text-xl"><span className="font-bold text-gray-800">Total</span><span className="font-bold text-blue-600">Rp {calculateTotal().toLocaleString('id-ID')}</span></div>
            <button onClick={handleCheckout} disabled={cart.length === 0 || loading} className={`w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 shadow-lg transition-all ${cart.length === 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-blue-200 hover:shadow-blue-300 transform hover:-translate-y-1 active:scale-95'}`}>{loading ? "Memproses..." : <><CreditCard size={20}/> Bayar Sekarang</>}</button>
        </div>
      </div>
    </div>
  );
}