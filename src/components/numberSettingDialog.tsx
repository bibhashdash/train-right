import { TextInput } from '@expo/ui';
import { AlertDialog, Button, Column, Text, TextButton } from '@expo/ui/jetpack-compose';
import { fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers';
import { useState } from 'react';

interface NumberSettingDialogProps {
    title: string;
    unit: string;
    value: number;
    min: number;
    max: number;
    onSave: (value: number) => void;
    onDismiss: () => void;
}

export const NumberSettingDialog = ({ title, unit, value, min, max, onSave, onDismiss }: NumberSettingDialogProps) => {
    const [draft, setDraft] = useState(String(value));
    const parsed = Number(draft);
    const isValid = draft.trim() !== '' && Number.isInteger(parsed) && parsed >= min && parsed <= max;

    return (
        <AlertDialog onDismissRequest={onDismiss}>
            <AlertDialog.Title>
                <Text>{title}</Text>
            </AlertDialog.Title>
            <AlertDialog.Text>
                <Column modifiers={[fillMaxWidth()]}>
                    <TextInput
                        defaultValue={draft}
                        onChangeText={setDraft}
                        keyboardType="number-pad"
                        autoFocus
                        accessibilityLabel={title}
                    />
                    <Text style={{ typography: 'bodySmall' }}>{`${min}–${max} ${unit}`}</Text>
                </Column>
            </AlertDialog.Text>
            <AlertDialog.ConfirmButton>
                <Button enabled={isValid} onClick={() => onSave(parsed)}>
                    <Text>Save</Text>
                </Button>
            </AlertDialog.ConfirmButton>
            <AlertDialog.DismissButton>
                <TextButton onClick={onDismiss}>
                    <Text>Cancel</Text>
                </TextButton>
            </AlertDialog.DismissButton>
        </AlertDialog>
    );
};
