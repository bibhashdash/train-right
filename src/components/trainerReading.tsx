import { TrainerData } from "@/ble/gatt";
import { useTheme } from "@/hooks/use-theme";
import { DEFAULT_FTP, POWER_ZONE_SCALE } from "@/training/power-zones";
import { formatReading } from "@/utils/format-reading";
import { Column, RNHostView, Row, Text } from '@expo/ui/jetpack-compose';
import { fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers';
import { SymbolView } from 'expo-symbols';
import { ReadingsWrapper } from "./readingsWrapper";
import { ZoneLadder } from "./zoneLadder";

interface ReadingsProps {
    trainerData: TrainerData;
    averagePower: number | null;
    ftp?: number;
    targetZone?: number | null;
}
export const TrainerReading = ({ trainerData, averagePower, ftp = DEFAULT_FTP, targetZone }: ReadingsProps) => {
    const theme = useTheme();
    return (
        <ReadingsWrapper>
            <Row horizontalArrangement="spaceBetween" modifiers={[fillMaxWidth()]}>
                <Column horizontalAlignment="center">
                    <RNHostView matchContents>
                        <SymbolView name={{ ios: 'bolt.fill', android: 'bolt', web: 'bolt' }} size={24} tintColor={theme.text} accessibilityLabel="power" />
                    </RNHostView>
                    <Text style={{fontSize: 28}}>{formatReading(averagePower)}</Text>
                </Column>
                <Column horizontalAlignment="center">
                    <RNHostView matchContents>
                        <SymbolView size={24} name={{  ios: 'arrow.triangle.2.circlepath', android: 'autorenew', web: 'autorenew' }} tintColor={theme.text} accessibilityLabel="cadence" />
                    </RNHostView>
                    <Text style={{fontSize: 28}}>{formatReading(trainerData.cadence)}</Text>
                </Column>
            </Row>

            <ZoneLadder value={averagePower} threshold={ftp} scale={POWER_ZONE_SCALE} targetZone={targetZone} />
        </ReadingsWrapper>
    )
}
