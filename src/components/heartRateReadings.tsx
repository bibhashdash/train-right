import { formatReading } from "@/utils/format-reading";
import { TrainerData } from "@/ble/gatt";
import { useTheme } from "@/hooks/use-theme";
import { DiscoveredSensor, SensorKind } from "@/hooks/useBLE";
import { Card, Column, ElevatedCard, Host, RNHostView, Row, Text } from '@expo/ui/jetpack-compose';
import { align, fillMaxHeight, fillMaxSize, fillMaxWidth, paddingAll, size, weight } from '@expo/ui/jetpack-compose/modifiers';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Device } from "react-native-ble-plx";
import { ReadingsWrapper } from "./readingsWrapper";

interface ReadingsProps {
    reading: number | null | undefined
}
export const HeartRateReading = ({ reading }: ReadingsProps) => {
    const theme = useTheme();
    return (
        <ReadingsWrapper>
            <Row horizontalArrangement={{spacedBy: 6}} modifiers={[fillMaxWidth()]}>
                <RNHostView matchContents>
                        <SymbolView name={{ ios: 'heart.text.square.fill', android: 'ecg_heart', web: 'ecg_heart' }} size={16} tintColor={theme.text} accessibilityLabel="power icon" />
                    </RNHostView>
                <Text>{formatReading(reading, "bpm")}</Text>
            </Row>

        </ReadingsWrapper>
    )
}