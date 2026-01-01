// client/src/pages/admin/index.js
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { useRouter } from 'next/router'; 
import * as XLSX from 'xlsx'; 
import { 
  Trash2, Edit, Save, ArrowLeft, Package, Plus, FolderPlus, 
  CheckCircle, AlertCircle, X, Loader2, AlertTriangle, FileText, Upload, LogOut, LayoutDashboard 
} from 'lucide-react';

export default function AdminPage() {
  const router = useRouter(); 
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [form, setForm] = useState({
    id: null, name: '', price: '', stock: '', categoryId: '', image: '', size: ''
  });

  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [notif, setNotif] = useState({ show: false, type: '', message: '' }); 
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, name: '' });
  const [catModal, setCatModal] = useState({ show: false, value: '' });

  const fileInputRef = useRef(null);

  // === 1. PROTEKSI HALAMAN (CEK TOKEN & ROLE) ===
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token) {
        // Belum login -> Tendang ke Login
        router.push('/login');
    } else if (role !== 'admin') {
        // Login tapi bukan Admin (misal Kasir iseng) -> Tendang ke Depan
        alert("⛔ Akses Ditolak! Halaman ini khusus Owner/Admin.");
        router.push('/');
    } else {
        // Aman -> Ambil Data
        fetchData();
    }
  }, []);

  // === FUNGSI LOGOUT ===
  const handleLogout = () => {
    localStorage.clear(); // Hapus token, role, username
    router.push('/login');
  };

  const fetchData = async () => {
    try {
      const [resProduct, resCategory] = await Promise.all([
        axios.get('http://localhost:5001/api/products'),
        axios.get('http://localhost:5001/api/categories')
      ]);
      setProducts(resProduct.data);
      setCategories(resCategory.data);
      if (resCategory.data.length > 0 && !form.categoryId) {
        setForm(prev => ({ ...prev, categoryId: resCategory.data[0].id }));
      }
      setLoading(false);
    } catch (error) {
      console.error("Gagal Fetch:", error);
    }
  };

  // --- LOGIKA IMPORT EXCEL ---
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsName = wb.SheetNames[0];
        const ws = wb.Sheets[wsName];
        const data = XLSX.utils.sheet_to_json(ws);

        if (data.length === 0) {
            alert("File Excel kosong!");
            return;
        }

        setIsProcessing(true);
        await axios.post('http://localhost:5001/api/products/bulk', data);
        
        setNotif({ show: true, type: 'success', message: `Berhasil import ${data.length} produk!` });
        fetchData(); 

      } catch (error) {
        console.error(error);
        setNotif({ show: true, type: 'error', message: 'Gagal memproses file Excel.' });
      } finally {
        setIsProcessing(false);
        e.target.value = null; 
      }
    };
    reader.readAsBinaryString(file);
  };

  // --- DOWNLOAD TEMPLATE ---
  const downloadTemplate = () => {
    const templateData = [
        { 
          name: "Contoh Kemeja", 
          size: "M",           
          price: 150000, 
          stock: 10, 
          categoryId: categories[0]?.id || 1, 
          image: "https://via.placeholder.com/150"
        },
        { 
          name: "Contoh Topi", 
          size: "", 
          price: 50000, 
          stock: 20, 
          categoryId: categories[0]?.id || 1, 
          image: ""
        }
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "Template_Import_Produk.xlsx");
  };

  const saveCategory = async () => {
    if (!catModal.value) return;
    setIsProcessing(true);
    try {
        const res = await axios.post('http://localhost:5001/api/categories', { name: catModal.value });
        const newCats = [...categories, res.data];
        setCategories(newCats);
        setForm(prev => ({ ...prev, categoryId: res.data.id }));
        setCatModal({ show: false, value: '' });
        setNotif({ show: true, type: 'success', message: 'Kategori baru berhasil dibuat!' });
    } catch (error) {
        setNotif({ show: true, type: 'error', message: 'Gagal buat kategori.' });
    } finally { setIsProcessing(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock) {
        setNotif({ show: true, type: 'error', message: 'Lengkapi data wajib!' });
        return;
    }
    let finalCatId = form.categoryId || (categories.length > 0 ? categories[0].id : null);
    if (!finalCatId) {
        setNotif({ show: true, type: 'error', message: 'Kategori kosong.' });
        return;
    }
    setIsProcessing(true);
    try {
      const payload = {
          name: form.name,
          size: form.size || '', 
          price: parseInt(form.price),
          stock: parseInt(form.stock),
          categoryId: parseInt(finalCatId),
          image: form.image || ''
      };
      if (form.id) {
        await axios.put(`http://localhost:5001/api/products/${form.id}`, payload);
        setNotif({ show: true, type: 'success', message: 'Produk diupdate!' });
      } else {
        await axios.post('http://localhost:5001/api/products', payload);
        setNotif({ show: true, type: 'success', message: 'Produk disimpan!' });
      }
      setForm(prev => ({ id: null, name: '', price: '', stock: '', categoryId: prev.categoryId, image: '', size: '' }));
      fetchData(); 
    } catch (error) {
      setNotif({ show: true, type: 'error', message: error.response?.data?.error || 'Gagal.' });
    } finally { setIsProcessing(false); }
  };

  const executeDelete = async () => {
    setIsProcessing(true);
    try {
      await axios.delete(`http://localhost:5001/api/products/${deleteModal.id}`);
      setDeleteModal({ show: false, id: null, name: '' });
      setNotif({ show: true, type: 'success', message: 'Dihapus.' });
      fetchData();
    } catch (error) { setNotif({ show: true, type: 'error', message: 'Gagal hapus.' }); }
    finally { setIsProcessing(false); }
  };

  const handleEdit = (product) => {
    setForm({
        id: product.id,
        name: product.name,
        size: product.size || '', 
        price: product.price,
        stock: product.stock,
        categoryId: product.categoryId || (categories[0]?.id),
        image: product.image || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans text-gray-800">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 bg-white p-4 rounded-xl shadow-sm gap-4">
        <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white"><Package size={24} /></div>
            <div><h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1><p className="text-sm text-gray-500">Manajemen Stok Barang</p></div>
        </div>
        
        {/* MENU KANAN: Statistik, Logout, Laporan */}
        <div className="flex items-center gap-2 md:gap-3 flex-wrap">
             {/* TOMBOL STATISTIK */}
            <Link href="/admin/dashboard" className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 shadow-indigo-200 shadow-lg transition flex items-center gap-2 text-sm">
                <LayoutDashboard size={16} /> Statistik
            </Link>

            {/* TOMBOL LAPORAN */}
            <Link href="/admin/transactions" className="bg-white text-gray-600 border border-gray-300 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50 hover:text-purple-600 transition flex items-center gap-2 text-sm">
                <FileText size={16} /> Laporan
            </Link>

            {/* TOMBOL KE KASIR */}
            <Link href="/" className="bg-white text-gray-600 border border-gray-300 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50 hover:text-blue-600 transition flex items-center gap-2 text-sm">
                <ArrowLeft size={18} /> Ke Kasir
            </Link>

            {/* TOMBOL LOGOUT */}
            <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 bg-red-50 hover:bg-red-100 border border-red-200 px-4 py-2 rounded-lg font-bold text-sm transition" title="Keluar">
                <LogOut size={16}/>
            </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* === FORM INPUT === */}
        <div className="w-full lg:w-1/3 h-fit bg-white p-6 rounded-xl shadow-md border border-gray-100 sticky top-4 z-10">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800 border-b pb-2">
                {form.id ? <Edit size={20} className="text-yellow-500"/> : <Plus size={20} className="text-blue-500"/>}
                {form.id ? "Edit Produk" : "Tambah Produk Baru"}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
                <div><label className="block text-sm font-semibold text-gray-700 mb-1">Nama Produk</label><input type="text" required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Contoh: Kemeja Flannel"/></div>
                
                <div className="flex gap-4">
                    <div className="flex-1"><label className="block text-sm font-semibold text-gray-700 mb-1">Harga (Rp)</label><input type="number" required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" value={form.price} onChange={e => setForm({...form, price: e.target.value})}/></div>
                </div>

                <div className="flex gap-4">
                    <div className="flex-1"><label className="block text-sm font-semibold text-gray-700 mb-1">Stok</label><input type="number" required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})}/></div>
                    {/* INPUT SIZE */}
                    <div className="w-1/3"><label className="block text-sm font-semibold text-gray-700 mb-1">Ukuran</label><input type="text" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="M/L" value={form.size} onChange={e => setForm({...form, size: e.target.value})}/></div>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Kategori</label>
                    <div className="flex gap-2">
                        <select className="flex-1 p-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value})}>
                            {categories.length === 0 && <option value="">Loading...</option>}
                            {categories.map((cat) => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}
                        </select>
                        <button type="button" onClick={() => setCatModal({ show: true, value: '' })} className="bg-blue-50 text-blue-600 p-2 rounded-lg hover:bg-blue-100 transition border border-blue-100"><FolderPlus size={20} /></button>
                    </div>
                </div>
                <div><label className="block text-sm font-semibold text-gray-700 mb-1">URL Gambar (Opsional)</label><input type="text" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm text-gray-600 transition" value={form.image} onChange={e => setForm({...form, image: e.target.value})} placeholder="https://..."/></div>

                <div className="flex gap-2 pt-2">
                    {form.id && (<button type="button" onClick={() => setForm(prev => ({ ...prev, id: null, name: '', price: '', stock: '', image: '', size: '' }))} className="flex-1 bg-gray-100 text-gray-600 py-2 rounded-lg font-bold hover:bg-gray-200 transition">Batal</button>)}
                    <button type="submit" disabled={isProcessing} className={`flex-1 py-2 rounded-lg font-bold text-white transition flex justify-center items-center gap-2 shadow-lg ${form.id ? 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-200' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'}`}>{isProcessing ? <Loader2 className="animate-spin" size={18}/> : <Save size={18} />}{form.id ? "Update Produk" : "Simpan Produk"}</button>
                </div>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="font-bold text-gray-700 mb-2 flex items-center gap-2"><Upload size={18}/> Import Excel</h3>
                <p className="text-xs text-gray-500 mb-3">Upload file Excel untuk input banyak barang sekaligus.</p>
                <div className="flex gap-2">
                    <button onClick={downloadTemplate} className="flex-1 bg-white border border-green-600 text-green-600 py-2 rounded-lg text-sm font-bold hover:bg-green-50 transition">
                        Download Template
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx, .xls" className="hidden" />
                    <button onClick={() => fileInputRef.current.click()} className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-green-700 shadow-green-200 shadow-lg transition">
                        Upload Excel
                    </button>
                </div>
            </div>

        </div>

        {/* === TABEL DATA === */}
        <div className="flex-1 bg-white p-6 rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Daftar Stok ({products.length} Item)</h2>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm uppercase">
                            <th className="p-4 font-bold">Produk</th>
                            <th className="p-4 font-bold">Kategori</th>
                            <th className="p-4 font-bold text-center">Ukuran</th>
                            <th className="p-4 font-bold">Harga</th>
                            <th className="p-4 font-bold text-center">Stok</th>
                            <th className="p-4 font-bold text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {products.length === 0 ? (
                             <tr>
                                <td colSpan="6" className="p-8 text-center text-gray-400">
                                    Belum ada produk. Silakan tambah atau import.
                                </td>
                             </tr>
                        ) : (
                            products.map((item) => (
                                <tr key={item.id} className="hover:bg-blue-50 transition-colors group">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-md overflow-hidden border border-gray-200 flex-shrink-0">
                                                {item.image ? (
                                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-300"><Package size={16}/></div>
                                                )}
                                            </div>
                                            <span className="font-semibold text-gray-800">{item.name}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-gray-500">
                                        <span className="bg-gray-100 px-2 py-1 rounded text-xs font-semibold">
                                            {item.category ? item.category.name : '-'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-center">
                                        {item.size ? (
                                            <span className="font-bold text-gray-700 bg-gray-200 px-2 py-1 rounded text-xs">
                                                {item.size}
                                            </span>
                                        ) : (
                                            <span className="text-gray-300 text-xs">-</span>
                                        )}
                                    </td>
                                    <td className="p-4 font-medium text-gray-800">Rp {item.price.toLocaleString('id-ID')}</td>
                                    <td className="p-4 text-center">
                                        <span className={`px-2 py-1 rounded text-xs font-bold 
                                            ${item.stock < 5 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                                            {item.stock}
                                        </span>
                                    </td>
                                    <td className="p-4 text-center">
                                        <div className="flex justify-center gap-2">
                                            <button 
                                                onClick={() => handleEdit(item)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition border border-transparent hover:border-blue-200"
                                                title="Edit"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button 
                                                onClick={() => setDeleteModal({ show: true, id: item.id, name: item.name })}
                                                className="p-1.5 text-red-500 hover:bg-red-100 rounded-md transition border border-transparent hover:border-red-200"
                                                title="Hapus"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
      
      {/* MODAL (TIDAK BERUBAH) */}
      {notif.show && (<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"><div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center scale-100 animate-in zoom-in-95 duration-200 relative"><button onClick={() => setNotif({ ...notif, show: false })} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={20} /></button><div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${notif.type === 'success' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>{notif.type === 'success' ? <CheckCircle size={32} /> : <AlertCircle size={32} />}</div><h3 className="text-xl font-bold text-gray-900 mb-2">{notif.type === 'success' ? 'Berhasil!' : 'Gagal!'}</h3><p className="text-gray-600 mb-6">{notif.message}</p><button onClick={() => setNotif({ ...notif, show: false })} className="w-full py-2.5 rounded-xl bg-gray-900 text-white font-bold hover:bg-black transition">Tutup</button></div></div>)}
      {deleteModal.show && (<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"><div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center scale-100 animate-in zoom-in-95 duration-200"><div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600"><AlertTriangle size={32} /></div><h3 className="text-xl font-bold text-gray-900 mb-2">Hapus Produk?</h3><p className="text-gray-600 mb-6 text-sm">Anda yakin ingin menghapus <span className="font-bold text-gray-800">"{deleteModal.name}"</span>?</p><div className="flex gap-3"><button onClick={() => setDeleteModal({ show: false, id: null, name: '' })} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-bold hover:bg-gray-50 transition">Batal</button><button onClick={executeDelete} disabled={isProcessing} className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition flex justify-center items-center gap-2">{isProcessing ? <Loader2 className="animate-spin" size={18}/> : "Ya, Hapus"}</button></div></div></div>)}
      {catModal.show && (<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"><div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 scale-100 animate-in zoom-in-95 duration-200"><h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><FolderPlus className="text-blue-600"/> Tambah Kategori</h3><input type="text" autoFocus className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none mb-6" placeholder="Nama Kategori (misal: Topi)" value={catModal.value} onChange={(e) => setCatModal({ ...catModal, value: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && saveCategory()}/><div className="flex gap-3"><button onClick={() => setCatModal({ show: false, value: '' })} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-bold hover:bg-gray-50 transition">Batal</button><button onClick={saveCategory} disabled={isProcessing || !catModal.value} className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition flex justify-center items-center gap-2">{isProcessing ? <Loader2 className="animate-spin" size={18}/> : "Simpan"}</button></div></div></div>)}
    </div>
  );
}