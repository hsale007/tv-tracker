import Header from "./Header";
import Logo from "./Logo";

export default function MobileHeader() {
  return (
    <Header>
      <div className="mr-auto">
        <Logo />
      </div>
    </Header>
  );
}
