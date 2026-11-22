import Link from "next/link";
import { CallBar, SubFooter, SubHeader } from "../components/Chrome";

export default function NotFound() {
  return (
    <main>
      <SubHeader />
      <div className="wrap">
        <section className="block">
          <div className="card">
            <h1>페이지를 찾을 수 없습니다</h1>
            <p>주소가 바뀌었거나 없는 페이지입니다.</p>
            <p>
              <Link href="/">홈으로</Link> · <Link href="/area">출장지역</Link> · <Link href="/guide">가이드</Link>
            </p>
          </div>
        </section>
      </div>
      <SubFooter />
      <CallBar />
    </main>
  );
}
