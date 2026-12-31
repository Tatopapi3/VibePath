import SectionNav from "@/components/ui/SectionNav";

export default function SheetNav({ trail }: { trail?: { label: string; href?: string }[] }) {
  return (
    <SectionNav
      current="learn"
      section="Cheat sheets"
      crumbs={trail ?? []}
      back={{ href: trail?.length ? "/cheatsheet" : "/learn", label: trail?.length ? "Cheat sheets" : "Curriculum" }}
    />
  );
}
