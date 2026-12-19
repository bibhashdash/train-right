import { useTheme } from '@/hooks/use-theme';
import { zoneFillFraction, zoneFor, type ZoneScale } from '@/training/zones';
import { readableTextColor } from '@/utils/color';
import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import { alpha, background, clip, fillMaxHeight, fillMaxWidth, Shapes, weight, width } from '@expo/ui/jetpack-compose/modifiers';

const INACTIVE_ZONE_ALPHA = 0.2;
const ZONE_METER_WIDTH = 6;

interface ZoneLadderProps {
    value: number | null | undefined;
    threshold: number;
    scale: ZoneScale;
}

export const ZoneLadder = ({ value, threshold, scale }: ZoneLadderProps) => {
    const theme = useTheme();
    const currentZone = zoneFor(value, threshold, scale);
    const zonesTopDown = [...scale.zones].reverse();

    return (
        <Column modifiers={[fillMaxHeight()]} verticalArrangement={{ spacedBy: 4 }}>
            {zonesTopDown.map((zone) => (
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
                            background(theme.background),
                        ]}
                    >
                        <Box
                            modifiers={[
                                fillMaxWidth(),
                                fillMaxHeight(zoneFillFraction(value, threshold, zone.id, scale)),
                                background(zone.color),
                            ]}
                        />
                    </Box>
                </Row>
            ))}
        </Column>
    );
};
