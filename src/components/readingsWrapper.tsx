import { ReactNode } from 'react';

import { Column, ElevatedCard } from '@expo/ui/jetpack-compose';
import { fillMaxHeight, fillMaxWidth, paddingAll, weight } from '@expo/ui/jetpack-compose/modifiers';
export const ReadingsWrapper = ({ children }: { children: ReactNode }) => {
    return (
        <ElevatedCard modifiers={[weight(1), fillMaxHeight()]}>
            <Column modifiers={[fillMaxWidth(), paddingAll(12)]}
                horizontalAlignment='center'
                verticalArrangement={{
                    spacedBy: 6
                }}>

                {children}
            </Column>
        </ElevatedCard>
    )
}