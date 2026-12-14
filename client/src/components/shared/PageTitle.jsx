export default function PageTitle({ title }) {
  return <title>{title ? `${title} | Tracker` : "Tracker"}</title>;
}
