export default function BrandLogo({ size = 40, showWordmark = false, subtitle = "Royal Craft House", light = true }) {
  return (
    <span className={`brand-lockup ${light ? "brand-light" : "brand-dark"}`}>
      <img
        src="/icon.svg"
        alt="Artisan's Corner Crest"
        width={size}
        height={size}
        className="brand-crest"
        style={{ width: size, height: size }}
      />
      {showWordmark && (
        <span className="brand-text">
          <span className="brand-title">Artisan's Corner</span>
          {subtitle && <span className="brand-subtitle">{subtitle}</span>}
        </span>
      )}
    </span>
  );
}
