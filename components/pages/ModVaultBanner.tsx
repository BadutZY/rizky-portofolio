import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";
import "./mod-vault-banner.css";

export const MOD_VAULT_URL = "https://modvault.rizkymp.my.id";

// Isometric block, drawn with the theme colours so it follows light and dark mode
function Block() {
  return (
    <svg viewBox="0 0 64 72" aria-hidden="true" shapeRendering="geometricPrecision">
      <path className="mv-top" d="M32 2 62 19 32 36 2 19Z" />
      <path className="mv-left" d="M2 19 32 36v34L2 53Z" />
      <path className="mv-right" d="M62 19 32 36v34l30-17Z" />
      <path className="mv-px" d="M26 13l6-3.5 6 3.5-6 3.5zM12 34l7 4v8l-7-4zM44 46l8-4.5v8L44 54z" />
    </svg>
  );
}

export default function ModVaultBanner() {
  return (
    <section className="mv-sec" aria-labelledby="mv-title">
      <div className="wrap">
        <Reveal variant="up">
          <a className="mv" href={MOD_VAULT_URL} data-cursor="Open">
            <span className="mv-art">
              <Block />
              <Block />
              <Block />
            </span>
            <span className="mv-body">
              <span className="mv-kicker">
                <i /> Minecraft mods
              </span>
              <span className="mv-title" id="mv-title">Mod Vault</span>
              <span className="mv-text">
                A separate home for the Minecraft mods I made, for Fabric, Forge and NeoForge. Browse each mod, see its versions and download it.
              </span>
              <span className="mv-url">modvault.rizkymp.my.id</span>
            </span>
            <span className="mv-go">
              Open the vault <Icon name="arrow-up-right" size={18} />
            </span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
