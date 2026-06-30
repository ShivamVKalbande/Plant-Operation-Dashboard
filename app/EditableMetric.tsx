import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';

interface EditableMetricProps {
    title: string;
    target: number;
    actual: number;
    gainLoss: number;
    initialValue: number;
    maxValue?: number;
    onValueChange?: (value: number) => void;
    onSave?: (value: number) => void;
    // NEW: optional "best combination" comparison
    bestValue?: number;
    bestLabel?: string;     // defaults to "Best Combo"
    lowerIsBetter?: boolean; // true for cost/rate (lower=better), false for GCV (higher=better)
}

export default function EditableMetric({
    title,
    target,
    actual,
    gainLoss,
    initialValue,
    maxValue = 100,
    onValueChange,
    onSave,
    bestValue,
    bestLabel = 'Best Combo',
    lowerIsBetter = false,
}: EditableMetricProps) {
    const [editing, setEditing] = useState(false);
    const [value, setValue] = useState(initialValue.toString());

    useEffect(() => {
        setValue(initialValue.toString());
    }, [initialValue]);

    const parsedValue = Number(value) || 0;
    const progress = (parsedValue / maxValue) * 100;
    const isPositive = gainLoss >= 0;

    const hasBestValue = bestValue !== undefined && bestValue !== null && !Number.isNaN(bestValue);
    const diff = hasBestValue ? parsedValue - (bestValue as number) : 0;
    // "Favorable" = actual value is on the good side of best (or equal)
    const diffFavorable = !hasBestValue
        ? true
        : lowerIsBetter
            ? diff <= 0
            : diff >= 0;
    const diffIsZero = hasBestValue && Math.abs(diff) < 0.005;

    const handleSave = () => {
        setEditing(false);
        const numValue = Number(value) || 0;
        if (onSave) {
            onSave(numValue);
        }
    };

    const handleChange = (text: string) => {
        // Handle empty fields cleanups cleanly
        setValue(text);
        if (onValueChange) {
            onValueChange(text === '' ? 0 : Number(text));
        }
    };

    return (
        <View style={styles.card}>
            {/* TOP */}
            <View style={styles.topRow}>
                <View style={styles.titleBlock}>
                    <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">
                        {title}
                    </Text>
                </View>

                <View style={styles.metaBlock}>
                    <View style={styles.metaPill}>
                        <Text style={styles.metaText}>Target </Text>
                        <Text style={styles.metaValue}>{target}</Text>
                    </View>

                    <View style={[styles.metaPill, styles.metaPillActual]}>
                        <Text style={styles.metaText}>Actual </Text>
                        <Text style={styles.metaValue}>{actual}</Text>
                    </View>
                </View>
            </View>

            {/* GAIN LOSS */}
            <View style={styles.gainRow}>
                <View style={[styles.gainDot, { backgroundColor: isPositive ? '#22C55E' : '#EF4444' }]} />
                <Text style={styles.gainLabel}>Gain / Loss</Text>
                <Text style={[styles.gainValue, { color: isPositive ? '#22C55E' : '#EF4444' }]}>
                    {isPositive ? '+' : ''}{gainLoss}
                </Text>
            </View>

            {/* PROGRESS BAR */}
            <View style={styles.progressWrapper}>
                <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${Math.min(Math.max(progress, 0), 100)}%` }]} />
                    <View style={[styles.thumb, { left: `${Math.min(Math.max(progress, 0), 100)}%` }]} />
                </View>
            </View>

            {/* VALUE EDIT LOGIC — this stays the ACTUAL value, never overwritten by best */}
            <View style={styles.valueRow}>
                <Text style={styles.valueLabel}>Current Value</Text>

                {editing ? (
                    <View style={styles.editRow}>
                        <TextInput
                            value={value}
                            keyboardType="numeric"
                            onChangeText={handleChange}
                            style={styles.input}
                            autoFocus
                        />
                        <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
                            <MaterialIcons name="check" size={18} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity onPress={() => setEditing(true)} style={styles.valueDisplay}>
                        <Text style={styles.valueText}>{value}</Text>
                        <View style={styles.editIcon}>
                            <Feather name="edit-2" size={13} color="#0095DA" />
                        </View>
                    </TouchableOpacity>
                )}
            </View>

            {/* BEST COMBINATION COMPARISON — only shows when bestValue is supplied */}
            {hasBestValue && (
                <View style={styles.bestCompareRow}>
                    <View style={styles.bestPill}>
                        <Feather name="award" size={12} color="#9333EA" style={{ marginRight: 4 }} />
                        <Text style={styles.bestLabel}>{bestLabel}</Text>
                        <Text style={styles.bestValue}>{bestValue}</Text>
                    </View>

                    <View
                        style={[
                            styles.diffPill,
                            {
                                backgroundColor: diffIsZero ? '#F0F6FA' : diffFavorable ? '#E8F9EE' : '#FCE8E6',
                            },
                        ]}
                    >
                        <Feather
                            name={diffIsZero ? 'minus' : diff > 0 ? 'arrow-up' : 'arrow-down'}
                            size={11}
                            color={diffIsZero ? '#8AAFC7' : diffFavorable ? '#22C55E' : '#EF4444'}
                        />
                        <Text
                            style={[
                                styles.diffText,
                                { color: diffIsZero ? '#617D93' : diffFavorable ? '#16A34A' : '#DC2626' },
                            ]}
                        >
                            {diff > 0 ? '+' : ''}
                            {diff.toFixed(2)}
                        </Text>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFF',
        borderRadius: 18,
        padding: 18,
        marginBottom: 14,
        shadowColor: '#0077B6',
        shadowOpacity: 0.07,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
        elevation: 3,
    },

    topRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        rowGap: 8,
        marginBottom: 12,
    },

    titleBlock: {
        backgroundColor: '#EBF5FB',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 6,
        flexShrink: 1,
        flexBasis: '55%',
        minWidth: 0,
        marginRight: 8,
    },

    title: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0077B6',
        letterSpacing: 0.5,
        flexShrink: 1,
    },

    metaBlock: {
        flexDirection: 'row',
        gap: 6,
        flexShrink: 0,
        flexWrap: 'wrap',
        justifyContent: 'flex-end',
    },

    metaPill: {
        flexDirection: 'row',
        backgroundColor: '#F0F6FA',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },

    metaPillActual: {
        backgroundColor: '#F0FDF4',
    },

    metaText: {
        fontSize: 11,
        color: '#8AAFC7',
        fontWeight: '500',
    },

    metaValue: {
        fontSize: 11,
        color: '#1A3A52',
        fontWeight: '700',
    },

    gainRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 16,
    },

    gainDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
    },

    gainLabel: {
        fontSize: 13,
        color: '#8AAFC7',
        fontWeight: '500',
    },

    gainValue: {
        fontSize: 14,
        fontWeight: '700',
        marginLeft: 4,
    },

    progressWrapper: {
        marginBottom: 16,
    },

    progressTrack: {
        height: 8,
        backgroundColor: '#E8F4FB',
        borderRadius: 8,
        position: 'relative',
        overflow: 'visible',
    },

    progressFill: {
        height: 8,
        backgroundColor: '#0095DA',
        borderRadius: 8,
    },

    thumb: {
        position: 'absolute',
        top: -4,
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: '#FFF',
        borderWidth: 3,
        borderColor: '#0095DA',
        marginLeft: -8,
        shadowColor: '#0095DA',
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },

    valueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderTopColor: '#F0F6FA',
        paddingTop: 14,
    },

    valueLabel: {
        fontSize: 13,
        color: '#8AAFC7',
        fontWeight: '600',
    },

    valueDisplay: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    valueText: {
        fontSize: 22,
        fontWeight: '800',
        color: '#1A3A52',
    },

    editIcon: {
        backgroundColor: '#EBF5FB',
        borderRadius: 8,
        padding: 6,
    },

    editRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    input: {
        borderWidth: 1.5,
        borderColor: '#0095DA',
        borderRadius: 10,
        width: 80,
        height: 40,
        paddingHorizontal: 12,
        fontSize: 16,
        fontWeight: '700',
        color: '#1A3A52',
        backgroundColor: '#F4F9FD',
    },

    saveBtn: {
        backgroundColor: '#0095DA',
        borderRadius: 10,
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },

    // NEW — Best combination comparison row
    bestCompareRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        rowGap: 8,
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F0F6FA',
    },

    bestPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5EEFD',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6,
        flexShrink: 1,
    },

    bestLabel: {
        fontSize: 11,
        color: '#9333EA',
        fontWeight: '600',
        marginRight: 6,
    },

    bestValue: {
        fontSize: 13,
        color: '#7E22CE',
        fontWeight: '800',
    },

    diffPill: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6,
        gap: 4,
    },

    diffText: {
        fontSize: 12,
        fontWeight: '700',
    },
});