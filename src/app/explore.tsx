// Deprecated explore screen — redirect to Expenses tab.
import { Redirect } from 'expo-router';

export default function Explore() {
  return <Redirect href="/expenses" />;
}
