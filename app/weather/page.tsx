import WeatherSearch from "./WeatherSearch";
import styles from "./weather.module.css";

export default function WeatherPage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Weather Search</h1>
      <WeatherSearch />
    </main>
  );
}
