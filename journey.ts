import { chapters, projects } from "./content";

// Order by the visual handoff, independent of the project data order.
export const order = [4, 3, 2, 1, 0];
export const route = [
  ...[0, 1, 2].map((page) => ({ page, step: 0, title: chapters[page] })),
  ...order.map((step) => ({ page: 3, step, title: projects[step][0] })),
  ...[4, 5, 6].map((page) => ({ page, step: 0, title: chapters[page] })),
];
export const first = (chapter: number) =>
  route.findIndex((item) => item.page === chapter);
export const frames = route.map(({ step }) => ({ step, n: 0, open: false }));
export function follow(change: (i: number) => void) {
  const root = document.documentElement;
  const update = () => {
    const pos = Math.max(0, Math.min(route.length - 1, scrollY / innerHeight));
    root.style.setProperty(
      "--distance",
      (pos / (route.length - 1)) * 100 + "%",
    );
    root.style.setProperty("--ride", String(pos));
    const portion = pos % 1;
    root.style.setProperty("--portion", String(portion));
    root.style.setProperty(
      "--passing",
      String(Math.sin(portion * Math.PI) ** 2),
    );
    document
      .querySelectorAll<HTMLElement>(".panel")
      .forEach((el, i) => el.style.setProperty("--offset", String(pos - i)));
    change(Math.round(pos));
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
  return () => {
    removeEventListener("scroll", update);
    removeEventListener("resize", update);
  };
}
