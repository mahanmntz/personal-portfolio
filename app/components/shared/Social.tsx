import { socialLinks } from "../../data/social";


export default function Social({ type }: { type: "social" | "publication" }) {
  return (
    <ul className="flex items-center flex-wrap gap-x-3 gap-y-2 my-5">
      {socialLinks
        .filter((item) => item.status === type)
        .map((value) => (
          <li key={value.id}>
            <a
              href={value.url} target="_blank" rel="noopener noreferrer"
              aria-label={value.name} title={value.name}
              className="flex min-h-10 min-w-10 items-center justify-center group"
            >
              <value.icon
                className="flex-shrink-0 h-5 w-5 text-zinc-500 group-hover:dark:text-white group-hover:text-zinc-800 duration-300"
                aria-hidden="true"
              />
            </a>
          </li>
        ))}
    </ul>
  );
}
