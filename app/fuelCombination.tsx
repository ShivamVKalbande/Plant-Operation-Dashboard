import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    FlatList,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMutation } from '@tanstack/react-query';
import { useRoute } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { fuelCombination } from './api/fuel';

const { width } = Dimensions.get('window');

export default function FuelCombination() {
    const router = useRouter();
    const route = useRoute();
    const { coalQuantity = '', coalRate = '', coalGcv = '' } = route.params || {};

    const [domestic, setDomestic] = useState(coalQuantity.toString());
    const [rate, setRate] = useState(coalRate.toString());
    const [gcv, setGcv] = useState(coalGcv.toString());

    const [combination, setCombination] = useState([]);
    const [error, setError] = useState('');
    const [suggestion, setSuggestion] = useState('');

    // Query Mutation API connection logic 
    const postTableMutation = useMutation({
        mutationFn: () => fuelCombination(domestic, rate, gcv),
        onSuccess: (data) => {
            if (data.bestCombinations && Array.isArray(data.bestCombinations)) {
                setCombination(data.bestCombinations);
                setError('');
                setSuggestion('');
            }
            if (data.message) {
                setSuggestion(data.message);
                setError('');
                setCombination([]);
            }
            if (data.error) {
                setError(data.error);
                setCombination([]);
                setSuggestion('');
            }
        }
    });

    useEffect(() => {
        setDomestic(coalQuantity.toString());
        setRate(coalRate.toString());
        setGcv(coalGcv.toString());
    }, [coalQuantity, coalRate, coalGcv]);

    const handleCalculateCombination = () => {
        postTableMutation.mutate();
    };

    return (
        <View style={styles.container}>
            {/* Redesigned Premium Top Header */}
            <LinearGradient
                colors={['#0077B6', '#0095DA']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.header}
            >
                <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={22} color="#FFF" />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>FUEL COMBINATION</Text>

                <View style={{ width: 36 }} /> {/* Visual alignment spacer */}
            </LinearGradient>

            {/* Main Content Area Container */}
            <FlatList
                data={combination}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.contentInner}
                ListHeaderComponent={
                    <>
                        {/* Redesigned Premium Metric Inputs Card Section */}
                        <View style={styles.filterSection}>
                            <Text style={styles.sectionFormTitle}>Input Specifications</Text>
                            
                            <View style={styles.filterRow}>
                                <View style={styles.inputWrapper}>
                                    <Text style={styles.inputLabel}>Domestic (MT)</Text>
                                    <TextInput
                                        style={styles.textInputStyle}
                                        placeholder="0.00"
                                        placeholderTextColor="#8AAFC7"
                                        keyboardType="numeric"
                                        value={domestic}
                                        onChangeText={setDomestic}
                                    />
                                </View>

                                <View style={styles.inputWrapper}>
                                    <Text style={styles.inputLabel}>Rate (₹)</Text>
                                    <TextInput
                                        style={styles.textInputStyle}
                                        placeholder="0.00"
                                        placeholderTextColor="#8AAFC7"
                                        keyboardType="numeric"
                                        value={rate}
                                        onChangeText={setRate}
                                    />
                                </View>

                                <View style={styles.inputWrapper}>
                                    <Text style={styles.inputLabel}>GCV (kcal)</Text>
                                    <TextInput
                                        style={styles.textInputStyle}
                                        placeholder="0.00"
                                        placeholderTextColor="#8AAFC7"
                                        keyboardType="numeric"
                                        value={gcv}
                                        onChangeText={setGcv}
                                    />
                                </View>
                            </View>

                            {/* Styled Action Button */}
                            <TouchableOpacity onPress={handleCalculateCombination} activeOpacity={0.8}>
                                <LinearGradient
                                    colors={['#0077B6', '#0095DA']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.submitButton}
                                >
                                    <Ionicons name="calculator-outline" size={18} color="#FFF" style={{ marginRight: 6 }} />
                                    <Text style={styles.submitButtonText}>Calculate Best Combinations</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>

                        {/* Informative helper hint styling standard */}
                        {!combination.length && !postTableMutation.isPending && !error && !suggestion && (
                            <View style={styles.hintContainer}>
                                <Ionicons name="information-circle-outline" size={18} color="#0095DA" />
                                <Text style={styles.hintText}>Please verify parameters & submit above to generate optimal data combinations.</Text>
                            </View>
                        )}

                        {/* Loading / Response State Handling UI */}
                        {postTableMutation.isPending && (
                            <ActivityIndicator size="large" color="#0077B6" style={{ marginVertical: 30 }} />
                        )}

                        {error ? (
                            <View style={styles.errorContainer}><Text style={styles.errorText}>{error}</Text></View>
                        ) : null}

                        {suggestion ? (
                            <View style={styles.suggestionContainer}><Text style={styles.suggestionText}>{suggestion}</Text></View>
                        ) : null}

                        {combination.length > 0 && (
                            <Text style={styles.resultsHeading}>Optimal Configurations Matrix</Text>
                        )}
                    </>
                }
                renderItem={({ item }) => (
                    /* Redesigned Card Matching the KPI & Filter Layout Style Structure */
                    <View style={styles.combinationCard}>
                        {/* Table Header Row inside Card */}
                        <View style={styles.tableHeader}>
                            <Text style={[styles.tableHeadText, { flex: 1.5 }]}>Colliery</Text>
                            <Text style={[styles.tableHeadText, { flex: 1, textAlign: 'right' }]}>Rate</Text>
                            <Text style={[styles.tableHeadText, { flex: 1, textAlign: 'right' }]}>Quantity</Text>
                            <Text style={[styles.tableHeadText, { flex: 1, textAlign: 'right' }]}>GCV</Text>
                        </View>

                        {/* Flat Data Row mapping */}
                        {item.Combination?.map((subItem: any, subIndex: number) => (
                            <View key={subIndex} style={styles.tableDataRow}>
                                <Text style={[styles.tableCellText, { flex: 1.5, fontWeight: '700', color: '#1A3A52' }]} numberOfLines={1}>
                                    {subItem.Colliery}
                                </Text>
                                <Text style={[styles.tableCellText, { flex: 1, textAlign: 'right' }]}>₹{subItem.Rate}</Text>
                                <Text style={[styles.tableCellText, { flex: 1, textAlign: 'right' }]}>{subItem.Quantity}</Text>
                                <Text style={[styles.tableCellText, { flex: 1, textAlign: 'right' }]}>{subItem.GCV}</Text>
                            </View>
                        ))}

                        {/* Card Interior Divider line styling */}
                        <View style={styles.cardDivider} />

                        {/* Aggregated Totals Footer Section Grid */}
                        <View style={styles.summaryFooterGrid}>
                            <View style={styles.footerDataColumn}>
                                <Text style={styles.footerLabel}>Total Qty</Text>
                                <Text style={styles.footerValue}>{item.TotalQuantity ? item.TotalQuantity.toFixed(2) : '0.00'}</Text>
                            </View>
                            <View style={styles.footerDataColumn}>
                                <Text style={styles.footerLabel}>Wtd Avg Rate</Text>
                                <Text style={styles.footerValue}>₹{item.WeightedAverageRate}</Text>
                            </View>
                            <View style={styles.footerDataColumn}>
                                <Text style={styles.footerLabel}>Wtd Avg GCV</Text>
                                <Text style={styles.footerValue}>{item.WeightedAverageGCV}</Text>
                            </View>
                        </View>

                        {/* Elegant Row Level Submission Handler Trigger */}
                        <TouchableOpacity 
                            style={styles.cardActionBtn}
                            activeOpacity={0.7}
                            onPress={() => router.push({
                                pathname: "fuelcoal",
                                params: { 
                                    bestQuantity: item.TotalQuantity, 
                                    bestRate: item.WeightedAverageRate, 
                                    bestGCV: item.WeightedAverageGCV, 
                                    simulationMode: true 
                                }
                            })}
                        >
                            <Text style={styles.cardActionBtnText}>Apply Combination Parameters</Text>
                            <Ionicons name="checkmark-circle" size={16} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F0F6FA',
    },
    header: {
        paddingTop: 45, // Enhanced for statusbar safe area spacing
        paddingHorizontal: 20,
        paddingBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between', // Fixed type error here
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 22,
    },
    iconBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.18)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '900',
        letterSpacing: 1.2,
    },
    contentInner: {
        padding: 18,
        paddingBottom: 40,
    },
    // Form Container Styling
    filterSection: {
        backgroundColor: '#FFF',
        borderRadius: 18,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    sectionFormTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1A3A52',
        marginBottom: 14,
        letterSpacing: 0.3,
        textTransform: 'uppercase',
    },
    filterRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 16,
    },
    inputWrapper: {
        flex: 1,
    },
    inputLabel: {
        fontSize: 11,
        color: '#8AAFC7',
        fontWeight: '700',
        marginBottom: 6,
    },
    textInputStyle: {
        backgroundColor: '#F4F9FD',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: '#D6EDFB',
        fontSize: 14,
        fontWeight: '600',
        color: '#1A3A52',
    },
    submitButton: {
        borderRadius: 12,
        paddingVertical: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitButtonText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '700',
    },
    // Interactive Matrix Cards Styling
    resultsHeading: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1A3A52',
        marginTop: 10,
        marginBottom: 12,
        letterSpacing: -0.2,
    },
    combinationCard: {
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 10,
        elevation: 2,
        borderTopWidth: 4,
        borderTopColor: '#0095DA',
    },
    tableHeader: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#EBF5FB',
        paddingBottom: 8,
        marginBottom: 8,
    },
    tableHeadText: {
        fontSize: 11,
        color: '#8AAFC7',
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    tableDataRow: {
        flexDirection: 'row',
        paddingVertical: 6,
        alignItems: 'center',
    },
    tableCellText: {
        fontSize: 13,
        color: '#4A657A',
        fontWeight: '500',
    },
    cardDivider: {
        height: 1,
        backgroundColor: '#EBF5FB',
        marginVertical: 12,
    },
    summaryFooterGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 14,
        backgroundColor: '#F4F9FD',
        padding: 10,
        borderRadius: 10,
    },
    footerDataColumn: {
        alignItems: 'center',
        flex: 1,
    },
    footerLabel: {
        fontSize: 10,
        color: '#8AAFC7',
        fontWeight: '700',
        marginBottom: 2,
    },
    footerValue: {
        fontSize: 13,
        fontWeight: '800',
        color: '#0077B6',
    },
    cardActionBtn: {
        backgroundColor: '#0095DA',
        borderRadius: 10,
        paddingVertical: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    cardActionBtnText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '700',
    },
    // Status Banners 
    hintContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EBF5FB',
        padding: 12,
        borderRadius: 12,
        gap: 8,
    },
    hintText: {
        flex: 1,
        fontSize: 12,
        color: '#0077B6',
        fontWeight: '500',
    },
    errorContainer: {
        backgroundColor: '#FCE8E6',
        padding: 12,
        borderRadius: 12,
    },
    errorText: {
        color: '#A82216',
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'center',
    },
    suggestionContainer: {
        backgroundColor: '#FFF9E6',
        padding: 12,
        borderRadius: 12,
    },
    suggestionText: {
        color: '#8A6D1C',
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'center',
    }
});