import * as Device from 'expo-device';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedIcon } from '@/components/animated-icon';
import { HintRow } from '@/components/hint-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { useEffect } from 'react';
import useBLE from '@/hooks/useBLE';

export default function HomeScreen() {

  const {allDevices,
    connectedDevice,
    connectToDevice,
    color,
    requestPermissions,
    scanForPeripherals} = useBLE();

    const openModal = async () => {
    // scanForDevices();
    // setIsModalVisible(true);
  };

  // const scanForDevices = async () => {
  //   const isPermissionsEnabled = await requestPermissions();
  //   if (isPermissionsEnabled) {
  //     scanForPeripherals();
  //   }
  // };
  
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title">Ride</ThemedText>
        <View style={{
          flexDirection: 'row',
          // flex: 1,
          gap: Spacing.two,
          height: 80,
          justifyContent: "space-evenly",
        }}>
          <View style={{
            borderRadius: 12,
            borderColor: Colors.light.textSecondary,
            borderWidth: 2,
            flex: 1,
            padding: Spacing.one,
            alignItems: "center"
          }}>
            <ThemedText>
              Power Source
            </ThemedText>
          </View>

          <View style={{
            borderRadius: 12,
            borderColor: Colors.light.textSecondary,
            borderWidth: 2,
            flex: 1,
            padding: Spacing.one,
            alignItems: "center"
          }}>
            <ThemedText>
              Heart Rate
            </ThemedText>
            <TouchableOpacity onPress={openModal}>
        <ThemedText>Connect</ThemedText>
      </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    maxWidth: MaxContentWidth,
    flexGrow: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    // alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  titleContainer: {
    gap: Spacing.half,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
  },
  title: {
    textAlign: 'center',
  },
  code: {
    textTransform: 'uppercase',
  },
  stepContainer: {
    gap: Spacing.three,
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
    borderRadius: Spacing.four,
  },
});
