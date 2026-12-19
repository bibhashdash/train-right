import { useTheme } from "@/hooks/use-theme";
import { DEFAULT_THRESHOLD_HEART_RATE, HEART_RATE_ZONE_SCALE } from "@/training/heart-rate-zones";
import { formatReading } from "@/utils/format-reading";
import { Column, RNHostView, Text } from '@expo/ui/jetpack-compose';
import { SymbolView } from 'expo-symbols';
import { ReadingsWrapper } from "./readingsWrapper";
import { ZoneLadder } from "./zoneLadder";

interface ReadingsProps {
    reading: number | null | undefined;
    thresholdHeartRate?: number;
    targetZone?: number | null;
}
export const HeartRateReading = ({ reading, thresholdHeartRate = DEFAULT_THRESHOLD_HEART_RATE, targetZone }: ReadingsProps) => {
    const theme = useTheme();
    return (
        <ReadingsWrapper>
            <Column horizontalAlignment="center">
                <RNHostView matchContents>
                    <SymbolView name={{ ios: 'heart.text.square.fill', android: 'ecg_heart', web: 'ecg_heart' }} size={24} tintColor={theme.text} accessibilityLabel="heart rate" />
                </RNHostView>
                <Text style={{fontSize: 28}}>{formatReading(reading)}</Text>
            </Column>

            <ZoneLadder value={reading} threshold={thresholdHeartRate} scale={HEART_RATE_ZONE_SCALE} targetZone={targetZone} />
        </ReadingsWrapper>
    )
}
