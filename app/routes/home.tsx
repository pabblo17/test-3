import { redirect } from "react-router";

export function meta() {
  return [
    { title: "Fifty Flowers - Products" },
    { name: "description", content: "Browse our flower catalog" },
  ];
}

export function loader() {
  return redirect("/products");
}

export default function Home() {
  return null;
}
