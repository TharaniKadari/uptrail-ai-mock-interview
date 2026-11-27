import { TrendingUp } from "lucide-react";

function BrandLogo() {
  return (
    <div className="logo">
      <div className="logo-icon">
        <TrendingUp size={23} strokeWidth={2.5} />
      </div>

      <span>
        UPTRAIL<span className="logo-dot">.</span>
      </span>
    </div>
  );
}

export default BrandLogo;