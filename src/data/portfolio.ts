export type Category = "all" | "food" | "moda" | "profissional";

export type Photo = {
  id: string;
  src: string;
  alt: string;
  category: Exclude<Category, "all">;
  width: number;
  height: number;
};

export const photos: Photo[] = [
  { id: "food-01", src: "/photos/food-01.jpg", alt: "Carpaccio fotografado com iluminação dramática", category: "food", width: 5710, height: 3807 },
  { id: "food-02", src: "/photos/food-02.jpg", alt: "Hot roll com apresentação refinada", category: "food", width: 5710, height: 3807 },
  { id: "food-03", src: "/photos/food-03.jpg", alt: "Brie aperitivo com composição gastronômica", category: "food", width: 5710, height: 3807 },
  { id: "food-04", src: "/photos/food-04.jpg", alt: "Detalhe gastronômico com textura e cor", category: "food", width: 6000, height: 4000 },
  { id: "food-05", src: "/photos/food-05.jpg", alt: "Prato gastronômico com composição elegante", category: "food", width: 6000, height: 4000 },
  { id: "food-06", src: "/photos/food-06.jpg", alt: "Fotografia gastronômica com destaque de textura", category: "food", width: 6000, height: 4000 },
  { id: "moda-01", src: "/photos/moda-01.jpg", alt: "Retrato de moda feminino em fundo escuro", category: "moda", width: 5304, height: 7952 },
  { id: "moda-02", src: "/photos/moda-02.jpg", alt: "Ensaio de moda com expressão marcante", category: "moda", width: 5304, height: 7952 },
  { id: "moda-03", src: "/photos/moda-03.jpg", alt: "Fotografia de moda com luz natural", category: "moda", width: 5304, height: 7952 },
  { id: "moda-04", src: "/photos/moda-04.jpg", alt: "Ensaio de moda com estilo editorial", category: "moda", width: 5304, height: 7952 },
  { id: "moda-05", src: "/photos/moda-05.jpg", alt: "Fotografia de moda com presença e atitude", category: "moda", width: 4000, height: 6000 },
  { id: "moda-06", src: "/photos/moda-06.jpg", alt: "Ensaio de moda com iluminação controlada", category: "moda", width: 4000, height: 6000 },
  { id: "prof-01", src: "/photos/prof-01.jpg", alt: "Retrato profissional em ambiente corporativo", category: "profissional", width: 6000, height: 4000 },
  { id: "prof-02", src: "/photos/prof-02.jpg", alt: "Retrato profissional masculino", category: "profissional", width: 4000, height: 6000 },
  { id: "prof-03", src: "/photos/prof-03.jpg", alt: "Retrato profissional com fundo neutro", category: "profissional", width: 4000, height: 6000 },
  { id: "prof-04", src: "/photos/prof-04.jpg", alt: "Retrato profissional com luz de estúdio", category: "profissional", width: 4000, height: 6000 },
  { id: "prof-05", src: "/photos/prof-05.jpg", alt: "Retrato profissional com composição editorial", category: "profissional", width: 4000, height: 6000 },
  { id: "prof-06", src: "/photos/prof-06.jpg", alt: "Retrato profissional com expressão confiante", category: "profissional", width: 4000, height: 6000 },
];

export const categories: { key: Category; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "food", label: "Gastronomia" },
  { key: "moda", label: "Moda" },
  { key: "profissional", label: "Profissional" },
];