import { useTheme } from '@/hooks/use-theme';
import { Column, RNHostView, Row, Text } from '@expo/ui/jetpack-compose';
import { weight } from '@expo/ui/jetpack-compose/modifiers';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';

interface SummaryStatProps {
    icon: SymbolViewProps['name'];
    label: string;
    value: string;
}

export const SummaryStat = ({ icon, label, value }: SummaryStatProps) => {
    const theme = useTheme();
    return (
        <Column horizontalAlignment="center" verticalArrangement={{ spacedBy: 4 }} modifiers={[weight(1)]}>
            <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 4 }}>
                <RNHostView matchContents>
                    <SymbolView name={icon} size={16} tintColor={theme.text} />
                </RNHostView>
                <Text style={{ typography: 'labelMedium' }}>{label}</Text>
            </Row>
            <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{value}</Text>
        </Column>
    );
};
