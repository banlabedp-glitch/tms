import { redirect} from 'next/navigation';
export default function Home() {
  redirect('/login');
}






{/*export default function Home() {
  return (
    <div style={{ padding: 20 }}>
      <h2>✅ App Running</h2>

      <p>Click below to login</p>

      <a href="/login">
        Go to Login
      </a>
    </div>
  );
}*/}