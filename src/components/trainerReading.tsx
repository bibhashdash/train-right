import { TrainerData } from "@/ble/gatt";
import { useTheme } from "@/hooks/use-theme";
import { DiscoveredSensor, SensorKind } from "@/hooks/useBLE";
import { DEFAULT_FTP, POWER_ZONES, powerZoneFor, zoneFillFraction } from "@/training/power-zones";
import { readableTextColor } from "@/utils/color";
import { formatReading } from "@/utils/format-reading";
import { Box, Card, Column, ElevatedCard, Host, RNHostView, Row, Text } from '@expo/ui/jetpack-compose';
import { align, alpha, background, clip, fillMaxHeight, fillMaxSize, fillMaxWidth, paddingAll, Shapes, size, weight, width } from '@expo/ui/jetpack-compose/modifiers';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Device } from "react-native-ble-plx";
import { ReadingsWrapper } from "./readingsWrapper";
const ZONES_TOP_DOWN = [...POWER_ZONES].reverse();
const INACTIVE_ZONE_ALPHA = 0.2;
const ZONE_METER_WIDTH = 6;

interface ReadingsProps {
    trainerData: TrainerData;
    averagePower: number | null;
    ftp?: number;
}
export const TrainerReading = ({ trainerData, averagePower, ftp = DEFAULT_FTP }: ReadingsProps) => {
    const theme = useTheme();
    const currentZone = powerZoneFor(averagePower, ftp);
    return (
        <ReadingsWrapper>
            <Row horizontalArrangement="spaceBetween" modifiers={[fillMaxWidth()]}>
                <Column horizontalArrangement="center">
                    <RNHostView matchContents>
                        <SymbolView name={{ ios: 'bolt.fill', android: 'bolt', web: 'bolt' }} size={16} tintColor={theme.text} accessibilityLabel="power icon" />
                    </RNHostView>
                    <Text style={{fontSize: 28}}>{averagePower}</Text>
                </Column>
                <Column horizontalArrangement="center">
                    <RNHostView matchContents>
                        <SymbolView name={{  ios: 'arrow.triangle.2.circlepath', android: 'autorenew', web: 'autorenew' }} size={16} tintColor={theme.text} accessibilityLabel="power icon" />
                    </RNHostView>
                    <Text style={{fontSize: 28}}>{trainerData.cadence}</Text>
                </Column>
            </Row>

            <Column modifiers={[fillMaxHeight()]} verticalArrangement={{spacedBy: 4}}>
                {ZONES_TOP_DOWN.map((zone) => (
                    <Row
                        key={zone.id}
                        horizontalArrangement={{ spacedBy: 6 }}
                        modifiers={[weight(1), fillMaxWidth()]}
                    >
                        <Box
                            contentAlignment="center"
                            modifiers={[
                                weight(1),
                                fillMaxHeight(),
                                alpha(zone.id <= currentZone ? 1 : INACTIVE_ZONE_ALPHA),
                                clip(Shapes.RoundedCorner(6)),
                                background(zone.color),
                            ]}
                        >
                            <Text
                                color={readableTextColor(zone.color)}
                                style={{ typography: 'titleLarge', fontWeight: 'bold' }}
                            >
                                {String(zone.id)}
                            </Text>
                        </Box>
                        <Box
                            contentAlignment="bottomCenter"
                            modifiers={[
                                width(ZONE_METER_WIDTH),
                                fillMaxHeight(),
                                clip(Shapes.RoundedCorner(ZONE_METER_WIDTH / 2)),
                                background(theme.backgroundElement),
                            ]}
                        >
                            <Box
                                modifiers={[
                                    fillMaxWidth(),
                                    fillMaxHeight(zoneFillFraction(averagePower, ftp, zone.id)),
                                    background(zone.color),
                                ]}
                            />
                        </Box>
                    </Row>
                ))}
            </Column>
        </ReadingsWrapper>
    )
}