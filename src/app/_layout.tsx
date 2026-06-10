import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ViewStyle } from 'react-native';

import { AppColors } from '@/constants/theme';
import { ExpensesProvider } from '@/context/ExpensesContext';

export default function RootLayout() {
  return (
    <ExpensesProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: AppColors.bg } as ViewStyle,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="expense/[id]"
          options={{
            presentation: 'modal',
            headerShown: true,
            title: 'Edit Expense',
            headerStyle: { backgroundColor: AppColors.surface },
            headerTintColor: AppColors.textPrimary,
            headerTitleStyle: { fontWeight: '700', color: AppColors.textPrimary } as any,
            headerShadowVisible: false,
            animation: 'slide_from_bottom',
          }}
        />
      </Stack>
    </ExpensesProvider>
  );
}
