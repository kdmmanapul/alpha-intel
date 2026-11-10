import StatusScreen from "./components/StatusScreen";

export const metadata = {
  title: "Page not found | Alpha Intel",
};

export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      title="Page not found"
      message="The page you're looking for doesn't exist or has been moved."
    />
  );
}
