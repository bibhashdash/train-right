import type { Ride } from '@/storage/rides';
import { formatReading } from '@/utils/format-reading';
import { Column, RNHostView, Row, Text, useMaterialColors } from '@expo/ui/jetpack-compose';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';

interface RideStatProps {
  icon: SymbolViewProps['name'];
  value: string;
}

const RideStat = ({ icon, value }: RideStatProps) => {
  const colors = useMaterialColors();
  return (
    <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 4 }}>
      <Text style={{ typography: 'titleSmall', fontWeight: 'bold' }}>{value}</Text>
      <RNHostView matchContents>
        <SymbolView name={icon} size={14} tintColor={colors.onSurfaceVariant} />
      </RNHostView>
    </Row>
  );
};

export const RideStats = ({ ride }: { ride: Ride }) => (
  <Column horizontalAlignment="end" verticalArrangement={{ spacedBy: 2 }}>
    <RideStat
      icon={{ ios: 'bolt.fill', android: 'bolt', web: 'bolt' }}
      value={formatReading(ride.averagePower, 'W')}
    />
    <RideStat
      icon={{ ios: 'heart.text.square.fill', android: 'ecg_heart', web: 'ecg_heart' }}
      value={formatReading(ride.averageHeartRate, 'bpm')}
    />
  </Column>
);
