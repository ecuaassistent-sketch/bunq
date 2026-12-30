import { MaskIcon } from "./MaskIcon";

type IconBubbleProps = {
  icon: string;
  color: string;
  base: string;
  fill: string;
  size?: number;
  iconSize?: number;
};

/** Round glassy icon chip (Base + Fill + Icon + Rim layers in the source). */
export function IconBubble({ icon, color, base, fill, size = 32, iconSize = 21 }: IconBubbleProps) {
  return (
    <span
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-full shadow-[inset_0_0_1px_rgba(255,255,255,0.22),0_4px_10px_-3px_rgba(0,0,0,0.5)]"
      style={{ width: size, height: size }}
    >
      <span className="absolute inset-0 opacity-60" style={{ backgroundColor: base }} />
      <span className="absolute inset-0" style={{ background: `linear-gradient(135deg, rgba(255,255,255,0.1) 0%, ${fill} 100%)` }} />
      <MaskIcon name={icon} color={color} size={iconSize} className="relative" />
      <span className="bunq-rim absolute inset-0" />
    </span>
  );
}
