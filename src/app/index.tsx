// Root index — redirect to the Expenses tab.
// The real home screen lives in src/app/(tabs)/expenses.tsx
import { Redirect } from 'expo-router';

export default function Index() {
  return <Redirect href="/expenses" />;
}
