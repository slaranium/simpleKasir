// client/src/pages/admin/dashboard.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { 
  LayoutDashboard, Package, DollarSign, TrendingUp, LogOut, ShoppingBag, Calendar, Filter
} from 'lucide-react';

export default function DashboardStats() {
  const router = useRouter();
  
  // 1. STATE UNTUK DATA
  const [rawData, setRawData] = useState({ transactions: [], products: [] });
  const [stats, setStats] = useState({
    totalOmzet: 0,
    totalTrx: 0,
    totalProducts: 0,
    chartData: [],
    topProducts: []
  });
  
  // 2. STATE UNTUK FILTER WAKTU (Default: '7days')
  // Pilihan: 'today', '7days', 'month', 'year'
  const [filter, setFilter] = useState('7days'); 
  const [loading, setLoading] = useState(true);

  // --- PROTEKSI HALAMAN ---
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) router.push('/login');
    else fetchData();
  }, []);

  // --- FETCH DATA SEKALI SAJA ---
  const fetchData = async () => {
    try {
      const [resTrx, resProd] = await Promise.all([
        axios.get('http://localhost:5001/api/transactions'),
        axios.get('http://localhost:5001/api/products')
      ]);
      
      // Simpan data mentah
      setRawData({ transactions: resTrx.data, products: resProd.data });
      setLoading(false);
    } catch (error) {
      console.error("Gagal load data dashboard", error);
    }
  };

  // --- RE-PROCESS SAAT FILTER BERUBAH ---
  useEffect(() => {
    if (rawData.transactions.length > 0 || rawData.products.length > 0) {
        processData(rawData.transactions, rawData.products, filter);
    }
  }, [filter, rawData]);

  // --- LOGIKA PINTAR PENGOLAH DATA ---
  const processData = (transactions, products, activeFilter) => {
    const now = new Date();
    let filteredTrx = [];
    let chartMap = {};

    // A. FILTER TRANSAKSI & SIAPKAN FORMAT GRAFIK
    if (activeFilter === 'today') {
        // --- LOGIKA HARI INI (Per Jam) ---
        filteredTrx = transactions.filter(t => {
            const d = new Date(t.createdAt);
            return d.getDate() === now.getDate() && 
                   d.getMonth() === now.getMonth() && 
                   d.getFullYear() === now.getFullYear();
        });

        // Siapkan slot 24 Jam (00 - 23)
        for(let i=0; i<24; i++) {
            const key = `${i}:00`;
            chartMap[key] = 0;
        }
        
        // Isi Data
        filteredTrx.forEach(t => {
            const hour = new Date(t.createdAt).getHours();
            chartMap[`${hour}:00`] += t.total;
        });

    } else if (activeFilter === '7days') {
        // --- LOGIKA 7 HARI (Per Tanggal) ---
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(now.getDate() - 6);
        
        filteredTrx = transactions.filter(t => new Date(t.createdAt) >= sevenDaysAgo);

        // Siapkan slot 7 hari terakhir
        for(let i=6; i>=0; i--) {
            const d = new Date();
            d.setDate(now.getDate() - i);
            const key = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
            chartMap[key] = 0;
        }

        filteredTrx.forEach(t => {
            const key = new Date(t.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
            if (chartMap[key] !== undefined) chartMap[key] += t.total;
        });

    } else if (activeFilter === 'month') {
        // --- LOGIKA BULAN INI (Per Tanggal) ---
        filteredTrx = transactions.filter(t => {
            const d = new Date(t.createdAt);
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        });

        // Siapkan slot tanggal 1 sampai hari ini/akhir bulan
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        for(let i=1; i<=daysInMonth; i++) {
            const key = `${i}`;
            chartMap[key] = 0;
        }

        filteredTrx.forEach(t => {
            const key = new Date(t.createdAt).getDate().toString();
            chartMap[key] += t.total;
        });

    } else if (activeFilter === 'year') {
        // --- LOGIKA TAHUN INI (Per Bulan) ---
        filteredTrx = transactions.filter(t => new Date(t.createdAt).getFullYear() === now.getFullYear());

        // Siapkan slot Jan - Des
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        months.forEach(m => chartMap[m] = 0);

        filteredTrx.forEach(t => {
            const mIndex = new Date(t.createdAt).getMonth();
            chartMap[months[mIndex]] += t.total;
        });
    }

    // B. FORMAT DATA CHART FINAL
    const chartData = Object.keys(chartMap).map(key => ({
        name: key,
        omzet: chartMap[key]
    }));

    // C. HITUNG TOP PRODUK (Berdasarkan filter yg dipilih)
    const productSales = {};
    filteredTrx.forEach(trx => {
        trx.items.forEach(item => {
            const name = item.product ? item.product.name : 'Unknown';
            // Gabungkan Nama + Size (biar Kemeja M dan L terpisah atau digabung terserah, disini digabung nama saja biar simpel)
            // const fullName = item.product?.size ? `${name} (${item.product.size})` : name; 
            if (!productSales[name]) productSales[name] = 0;
            productSales[name] += item.qty;
        });
    });
    
    const topProducts = Object.entries(productSales)
        .map(([name, qty]) => ({ name, qty }))
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 5);

    // D. UPDATE STATE
    setStats({
        totalOmzet: filteredTrx.reduce((acc, curr) => acc + curr.total, 0),
        totalTrx: filteredTrx.length,
        totalProducts: products.length, // Total produk stok tetap global
        chartData,
        topProducts
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans text-gray-800">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 bg-white p-4 rounded-xl shadow-sm gap-4">
            <div className="flex items-center gap-3">
                <div className="bg-indigo-600 p-2 rounded-lg text-white"><LayoutDashboard size={24} /></div>
                <div><h1 className="text-2xl font-bold text-gray-800">Executive Dashboard</h1><p className="text-sm text-gray-500">Ringkasan Performa Toko</p></div>
            </div>
            
            <div className="flex gap-3">
                 <Link href="/admin" className="flex items-center gap-2 text-gray-600 bg-gray-50 border border-gray-300 px-4 py-2 rounded-lg font-bold hover:bg-gray-100 transition text-sm">
                    <Package size={18}/> Stok
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 bg-red-50 hover:bg-red-100 border border-red-200 px-4 py-2 rounded-lg font-bold transition text-sm">
                    <LogOut size={18}/> Keluar
                </button>
            </div>
        </div>

        {loading ? (
             <div className="flex h-64 items-center justify-center text-gray-500">
                <p>Memuat Analitik...</p>
             </div>
        ) : (
            <div className="space-y-6">
                
                {/* === TOMBOL FILTER WAKTU === */}
                <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 w-fit flex gap-1">
                    {[
                        { id: 'today', label: 'Hari Ini' },
                        { id: '7days', label: '7 Hari' },
                        { id: 'month', label: 'Bulan Ini' },
                        { id: 'year', label: 'Tahun Ini' },
                    ].map((btn) => (
                        <button
                            key={btn.id}
                            onClick={() => setFilter(btn.id)}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2
                                ${filter === btn.id 
                                    ? 'bg-indigo-600 text-white shadow-md' 
                                    : 'text-gray-500 hover:bg-gray-100'
                                }`}
                        >
                            {btn.id === 'today' && <Calendar size={14}/>}
                            {btn.label}
                        </button>
                    ))}
                </div>

                {/* 1. KARTU STATISTIK (ANGKA) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-indigo-100 flex items-center gap-4 relative overflow-hidden group">
                        <div className="absolute right-0 top-0 p-10 bg-green-50 rounded-full translate-x-10 -translate-y-10 group-hover:scale-110 transition"></div>
                        <div className="p-4 bg-green-100 text-green-600 rounded-full z-10"><DollarSign size={32}/></div>
                        <div className="z-10">
                            <p className="text-gray-500 text-sm font-bold uppercase">Omzet ({filter === 'today' ? 'Hari Ini' : filter === 'year' ? 'Tahun Ini' : filter === 'month' ? 'Bulan Ini' : '7 Hari'})</p>
                            <h3 className="text-2xl font-bold text-gray-800">Rp {stats.totalOmzet.toLocaleString('id-ID')}</h3>
                        </div>
                    </div>
                    
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-indigo-100 flex items-center gap-4 relative overflow-hidden">
                        <div className="p-4 bg-blue-100 text-blue-600 rounded-full z-10"><ShoppingBag size={32}/></div>
                        <div className="z-10">
                            <p className="text-gray-500 text-sm font-bold uppercase">Transaksi Terjadi</p>
                            <h3 className="text-2xl font-bold text-gray-800">{stats.totalTrx} <span className="text-sm font-normal text-gray-400">Pesanan</span></h3>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-indigo-100 flex items-center gap-4">
                        <div className="p-4 bg-orange-100 text-orange-600 rounded-full"><Package size={32}/></div>
                        <div><p className="text-gray-500 text-sm font-bold uppercase">Total Database Stok</p><h3 className="text-2xl font-bold text-gray-800">{stats.totalProducts} <span className="text-sm font-normal text-gray-400">Item</span></h3></div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* 2. GRAFIK PENJUALAN (KIRI - LEBAR) */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <TrendingUp className="text-indigo-600"/> 
                            Grafik Penjualan 
                            <span className="text-sm font-normal text-gray-400 ml-2 bg-gray-100 px-2 py-1 rounded-full">
                                {filter === 'today' ? 'Per Jam' : filter === 'year' ? 'Per Bulan' : 'Per Tanggal'}
                            </span>
                        </h3>
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={stats.chartData}>
                                    <defs>
                                        <linearGradient id="colorOmzet" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.8}/>
                                            <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6"/>
                                    <XAxis 
                                        dataKey="name" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#9CA3AF', fontSize: 11}} 
                                        dy={10}
                                        interval={filter === 'month' ? 2 : 0} // Kalau bulan, loncati label biar gak numpuk
                                    />
                                    <YAxis 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#9CA3AF', fontSize: 11}} 
                                        tickFormatter={(value) => value >= 1000000 ? `${(value/1000000).toFixed(1)}Jt` : `${value/1000}k`}
                                    />
                                    <Tooltip 
                                        contentStyle={{backgroundColor: '#1F2937', color: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}} 
                                        itemStyle={{color: '#fff'}}
                                        formatter={(value) => [`Rp ${value.toLocaleString('id-ID')}`, 'Omzet']}
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="omzet" 
                                        stroke="#4F46E5" 
                                        strokeWidth={3} 
                                        fillOpacity={1} 
                                        fill="url(#colorOmzet)" 
                                        animationDuration={1000}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* 3. PRODUK TERLARIS (KANAN - KECIL) */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Package className="text-orange-500"/> 
                            Top 5 {filter === 'today' ? 'Hari Ini' : ''}
                        </h3>
                        <div className="space-y-4">
                            {stats.topProducts.length === 0 ? (
                                <div className="text-center py-10 text-gray-400 text-sm border-2 border-dashed border-gray-100 rounded-xl">
                                    Belum ada data penjualan<br/>di periode ini.
                                </div>
                            ) : stats.topProducts.map((prod, idx) => (
                                <div key={idx} className="flex justify-between items-center border-b border-gray-50 last:border-0 pb-3 last:pb-0 group hover:bg-gray-50 p-2 rounded-lg transition">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-sm ${idx === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-white border text-gray-600'}`}>
                                            #{idx + 1}
                                        </div>
                                        <span className="text-sm font-semibold text-gray-700 line-clamp-1">{prod.name}</span>
                                    </div>
                                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded border border-indigo-100">{prod.qty} terjual</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        )}
    </div>
  );
}