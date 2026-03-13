import './App.css'
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import { getToken, getUserAuthorization } from './data';
import { useEffect } from 'react';
import { getProfile, getSaved } from './data/test';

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
  }

  const profile = async () => {
    try{
      const response = await getProfile();
      console.log(response);
    } catch (e) {
      console.log(e);
    }
  }

  const saved = async () => {
    try{
      const response = await getSaved();
      console.log(response);
    } catch (e) {
      console.log(e);
    }
  }

  useEffect(() => {
    initAuth();
  }, [])

  return (
    <>
      <div>Ciao</div>
      <button onClick={profile}>Ottieni profilo</button>
      <button onClick={saved}>Brani salvati</button>
    </>
  )
}

export default App
