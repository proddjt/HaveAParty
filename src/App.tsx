import './App.css'
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import { getToken, getUserAuthorization } from './data';
import { useEffect } from 'react';

function App() {

  const initAuth = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');

    if (!urlParams || !code) {
      await getUserAuthorization();
    } else {
      await getToken(code);
    }

    const accessToken = localStorage.getItem('access_token');
    if (!accessToken) {
      throw new Error ("Access token not found");
    }
    console.log(accessToken, "Accesso riuscito!");
  }

  useEffect(() => {
    initAuth();
  }, [])

  return (
    <>
      <div>Ciao</div>
    </>
  )
}

export default App
