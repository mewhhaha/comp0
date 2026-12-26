/** What has been done about one comment on the poster. */
export type PosterLook = "draft" | "overdone" | "final";
export type PosterLooks = { light: PosterLook; button: PosterLook };
export type PosterCrop = { x: number; y: number; width: number; height: number };

const width = 1586;
const height = 992;

const sources: Record<PosterLook, string> = {
  draft: "/media-compare-draft.webp",
  overdone: "/image-review-demo.webp",
  final: "/image-review-demo.webp",
};

const lights: Record<PosterLook, string> = {
  draft: "a cool, pale sunset",
  overdone: "a glaring red sunset with four gulls",
  final: "a warm orange sunset with four gulls",
};

/** Stands in for a model that repaints parts of a picture: two finished posters, cut together. */
export function Poster({ light, button }: PosterLooks) {
  return (
    <span className="relative block">
      <img
        src={sources[light]}
        width={width}
        height={height}
        alt={`Harbour Lights poster: ${lights[light]} and a ${button === "draft" ? "coral" : "cream"} Book a seat button`}
        draggable={false}
        data-overdone={light === "overdone" || undefined}
        className="block h-auto w-full data-overdone:hue-rotate-[-18deg] data-overdone:saturate-200"
      />
      <img
        src={sources[button]}
        width={width}
        height={height}
        alt=""
        draggable={false}
        className="absolute inset-0 size-full [clip-path:inset(61.4%_77.4%_31.4%_3.7%_round_99px)]"
      />
    </span>
  );
}

/** Part of the poster, enlarged to fill the width. */
export function PosterDetail({ crop, looks }: { crop: PosterCrop; looks: PosterLooks }) {
  return (
    <span
      className="relative block overflow-hidden"
      style={{ aspectRatio: (crop.width * width) / (crop.height * height) }}
    >
      <span
        className="absolute block"
        style={{
          width: `${100 / crop.width}%`,
          left: `${(-100 * crop.x) / crop.width}%`,
          top: `${(-100 * crop.y) / crop.height}%`,
        }}
      >
        <Poster {...looks} />
      </span>
    </span>
  );
}
