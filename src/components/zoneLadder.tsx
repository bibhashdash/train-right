import { useTheme } from '@/hooks/use-theme';
import { zoneFillFraction, zoneFor, type ZoneScale } from '@/training/zones';
import { readableTextColor } from '@/utils/color';
import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import { alpha, background, border, clip, fillMaxHeight, fillMaxWidth, Shapes, weight, width } from '@expo/ui/jetpack-compose/modifiers';

const INACTIVE_ZONE_ALPHA = 0.2;
const TARGET_ZONE_ALPHA = 0.6;
const TARGET_BORDER_WIDTH = 3;
const ZONE_METER_WIDTH = 6;

interface ZoneLadderProps {
    value: number | null | undefined;
    threshold: number;
    scale: ZoneScale;
    targetZone?: number | null;
}

export const ZoneLadder = ({ value, threshold, scale, targetZone = null }: ZoneLadderProps) => {
    const theme = useTheme();
    const currentZone = zoneFor(value, threshold, scale);
    const zonesTopDown = [...scale.zones].reverse();
    const zoneAlpha = (zoneId: number) => {
        if (zoneId <= currentZone) return 1;
        return zoneId === targetZone ? TARGET_ZONE_ALPHA : INACTIVE_ZONE_ALPHA;
    };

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
                            alpha(zoneAlpha(zone.id)),
                            clip(Shapes.RoundedCorner(6)),
                            background(zone.color),
                            ...(zone.id === targetZone ? [border(TARGET_BORDER_WIDTH, theme.text)] : []),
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
