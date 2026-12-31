import SectionNav from "@/components/ui/SectionNav";

export default function MyAppNav({ title }: { title?: string }) {
  return (
    <SectionNav
      current="learn"
      section="My apps"
      crumbs={title ? [{ label: title }] : []}
      back={{ href: title ? "/learn/my-app" : "/learn", label: title ? "My apps" : "Curriculum" }}
    />
  );
}
