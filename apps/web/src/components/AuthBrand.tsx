import { GREECON_COMPANY, GREECON_DOMAIN } from "@greecon/shared";

/**
 * What stands beside the sign-in and request-access forms: the whole promise of the product in its own words (docs/17-constitution.md,
 * section 1) and what Greecon does and does not do to a site (the same sentence the Help page uses). Nothing here is claimed that the
 * product does not do. It only draws, and takes no data, so the live pages and their static twins both use it.
 */
export function AuthBrand() {
  const logo = `${process.env.NEXT_BASE_PATH ?? ""}/greecon-logo.svg`;
  return (
    <div className="login-brand">
      <p className="login-brand__mark">
        <img src={logo} alt="" width="32" height="45" />
        <span>Greecon</span>
      </p>
      <div className="login-brand__message">
        <p className="login-brand__promise">Open one screen and know whether your water, power and fields are all right, and what needs you now.</p>
        <p className="login-brand__reads">Greecon only reads your site. It cannot switch anything on or off.</p>
      </div>
      <p className="login-brand__foot">
        {GREECON_COMPANY} · {GREECON_DOMAIN}
      </p>
    </div>
  );
}
