export default function MarqueeTicker() {
  const teks =
    'ETALASE PO AKTIF  •  HARGA RUPIAH TRANSPARAN  •  PILIH VARIAN LANGSUNG DI KARTU  •  PESANAN LANGSUNG KE WHATSAPP PELAPAK  •  ';
  return (
    <div className="overflow-hidden border-y-2 border-ink bg-ink py-2.5">
      <div className="marquee-track">
        <span className="pr-8 font-grotesk text-sm font-bold uppercase tracking-[0.25em] text-turmeric">{teks}</span>
        <span aria-hidden="true" className="pr-8 font-grotesk text-sm font-bold uppercase tracking-[0.25em] text-turmeric">
          {teks}
        </span>
      </div>
    </div>
  );
}
