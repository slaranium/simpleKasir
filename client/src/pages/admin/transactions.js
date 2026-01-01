// client/src/pages/admin/transactions.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { ArrowLeft, FileText, Calendar, DollarSign, Package, Printer } from 'lucide-react';

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/transactions');
      setTransactions(res.data);
      setLoading(false);
    } catch (error) {
      console.error("Gagal ambil data", error);
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  // --- FUNGSI CETAK STRUK (POPUP) ---
  const handlePrint = (trx) => {
    const printWindow = window.open('', '', 'width=400,height=600');
    
    const receiptHTML = `
      <html>
        <head>
          <title>Struk #${trx.id}</title>
          <style>
            body { font-family: 'Courier New', monospace; font-size: 12px; padding: 20px; width: 300px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 20px; }
            .logo { width: 60px; height: auto; margin-bottom: 10px; display: block; margin-left: auto; margin-right: auto; }
            .divider { border-top: 1px dashed black; margin: 10px 0; }
            .item { display: flex; justify-content: space-between; margin-bottom: 5px; }
            .total { font-weight: bold; text-align: right; margin-top: 10px; font-size: 14px; }
            .footer { text-align: center; margin-top: 20px; font-size: 10px; color: #555; }
            .method { text-align: right; font-size: 10px; margin-top: 5px; font-style: italic; }
            @media print {
              @page { margin: 0; }
              body { margin: 10px; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <img src="/logo.png" alt="Logo Toko" class="logo" />
            
            <h3 style="margin:0">SCREAMBLE STORE</h3>
            <p style="margin:5px 0">Jl. Fashion No. 1, Jakarta</p>
            <p style="margin:0">${formatDate(trx.createdAt)}</p>
          </div>
          
          <div class="divider"></div>

          ${trx.items.map(item => `
            <div class="item">
              <span>
                ${item.product ? item.product.name : 'Item Dihapus'} 
                ${item.product && item.product.size ? `[${item.product.size}]` : ''} 
                <br/> 
                x${item.qty}
              </span>
              <span>Rp ${item.subtotal.toLocaleString('id-ID')}</span>
            </div>
          `).join('')}

          <div class="divider"></div>

          <div class="item total">
            <span>TOTAL:</span>
            <span>Rp ${trx.total.toLocaleString('id-ID')}</span>
          </div>

          <div class="method">
            Bayar via: ${trx.paymentMethod || 'CASH'}
          </div>

          <div class="footer">
            Terima Kasih sudah berbelanja!<br/>
            Barang yang sudah dibeli tidak dapat ditukar<br/>
            (kecuali cacat produksi)
          </div>
          
          <script>
            // Tunggu gambar loading sebentar baru print
            window.onload = function() { 
              setTimeout(function() {
                window.print(); 
                window.close();
              }, 500); 
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(receiptHTML);
    printWindow.document.close();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans text-gray-800">
      
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm">
        <div className="flex items-center gap-3">
            <div className="bg-purple-600 p-2 rounded-lg text-white">
                <FileText size={24} />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Laporan Penjualan</h1>
                <p className="text-sm text-gray-500">Rekap & Cetak Struk</p>
            </div>
        </div>
        <Link href="/admin" className="flex items-center gap-2 text-gray-600 hover:text-purple-600 font-semibold transition">
            <ArrowLeft size={20} /> Kembali ke Stok
        </Link>
      </div>

      {/* RINGKASAN OMZET */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-8 flex items-center justify-between">
         <div>
            <h3 className="text-gray-500 text-sm font-semibold uppercase">Total Transaksi</h3>
            <p className="text-3xl font-bold text-gray-800">{transactions.length} Pesanan</p>
         </div>
         <div className="text-right">
            <h3 className="text-gray-500 text-sm font-semibold uppercase">Total Pemasukan</h3>
            <p className="text-3xl font-bold text-green-600">
                Rp {transactions.reduce((acc, curr) => acc + curr.total, 0).toLocaleString('id-ID')}
            </p>
         </div>
      </div>

      {/* DAFTAR TRANSAKSI */}
      <div className="space-y-4">
        {loading ? (
            <p className="text-center text-gray-500">Memuat data...</p>
        ) : transactions.length === 0 ? (
            <div className="text-center p-10 bg-white rounded-xl text-gray-400">
                Belum ada transaksi hari ini.
            </div>
        ) : (
            transactions.map((trx) => (
                <div key={trx.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <div className="flex flex-col md:flex-row justify-between md:items-center border-b border-gray-100 pb-4 mb-4">
                        <div className="flex items-center gap-4 mb-2 md:mb-0">
                            <div className="bg-gray-100 p-2 rounded-full text-gray-500">
                                <Calendar size={20}/>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 font-bold uppercase">Waktu Transaksi</p>
                                <p className="font-semibold">{formatDate(trx.createdAt)}</p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                            {/* Metode Bayar Badge */}
                            <span className="text-xs bg-gray-100 border border-gray-300 px-2 py-1 rounded text-gray-600 font-bold uppercase mr-2">
                                {trx.paymentMethod || 'CASH'}
                            </span>

                            <button 
                                onClick={() => handlePrint(trx)}
                                className="flex items-center gap-2 bg-gray-800 text-white px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-black transition"
                                title="Cetak Struk"
                            >
                                <Printer size={16} /> Cetak Struk
                            </button>

                            <div className="text-right">
                                <p className="text-xs text-gray-400 font-bold uppercase">Total Bayar</p>
                                <p className="font-bold text-xl text-green-600">Rp {trx.total.toLocaleString('id-ID')}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-xs font-bold text-gray-400 uppercase mb-2 flex items-center gap-1">
                            <Package size={14}/> Barang dibeli:
                        </p>
                        <ul className="space-y-2">
                            {trx.items.map((item, idx) => (
                                <li key={idx} className="flex justify-between text-sm text-gray-700 border-b border-gray-200 last:border-0 pb-1 last:pb-0">
                                    <span>
                                        {item.product ? item.product.name : 'Produk Dihapus'} 
                                        {/* TAMPILKAN SIZE DI SINI */}
                                        {item.product && item.product.size ? <span className="font-bold ml-1">[{item.product.size}]</span> : ''}
                                        <span className="text-gray-400 ml-2">x{item.qty}</span>
                                    </span>
                                    <span className="font-medium">Rp {item.subtotal.toLocaleString('id-ID')}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            ))
        )}
      </div>

    </div>
  );
}