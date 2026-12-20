export default function Footer() {
  return (
    <footer className="border-t border-brand-border py-12 mt-auto">
      <div className="container-custom flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-right">
          <p className="text-brand-gold text-lg font-medium">AVORGAN BEAUTY</p>
          <p className="text-brand-muted text-sm mt-1">Dip Powder System</p>
        </div>
        <p className="text-brand-muted text-sm">
          © {new Date().getFullYear()} آوُرگان بیوتی — تمامی حقوق محفوظ است.
        </p>
      </div>
    </footer>
  );
}
