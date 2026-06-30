import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMutation } from '@tanstack/react-query';
import { getPlant, getUnit } from './api/operations';
import { bunkerTableData } from './api/bunker';

interface DropdownItem {
    label: string;
    value: string;
}

// Interface typed precisely against your live API payload design shape
interface TableRowData {
    Period: number;
    AFB_CV: string;
    CoalConsumption: string;
}

export default function BunkerScreen() {
    // Dropdown Visibility States
    const [showPlantDropdown, setShowPlantDropdown] = useState(false);
    const [showUnitDropdown, setShowUnitDropdown] = useState(false);
    const [showPeriodDropdown, setShowPeriodDropdown] = useState(false);

    // Filter Options Lists States
    const [plant, setPlant] = useState<DropdownItem[]>([{ label: "MAHAGENCO", value: "mahagenco" }]);
    const [unit, setUnit] = useState<DropdownItem[]>([{ label: "Unit", value: "" }]);
    
    const periodOptions = useMemo<DropdownItem[]>(() => [
        { label: "January", value: "jan" },
        { label: "February", value: "feb" },
        { label: "March", value: "mar" },
        { label: "April", value: "apr" },
        { label: "May", value: "may" },
        { label: "June", value: "jun" },
        { label: "July", value: "jul" },
        { label: "August", value: "aug" },
        { label: "September", value: "sep" },
        { label: "October", value: "oct" },
        { label: "November", value: "nov" },
        { label: "December", value: "dec" },
    ], []);

    // Selected Trackers
    const [selectedPlant, setSelectedPlant] = useState<DropdownItem>(plant[0]);
    const [selectedUnit, setSelectedUnit] = useState<DropdownItem>(unit[0]);
    const [selectedPeriod, setSelectedPeriod] = useState<DropdownItem>(periodOptions[0]);

    // Derived Functional Metrics State Variables
    const [totalGeneration, setTotalGeneration] = useState<number>(0);
    const [totalGainLoss, setTotalGainLoss] = useState<number>(0);
    const [plf, setPlf] = useState<number>(0);
    const [loadability, setLoadability] = useState<number>(0);

    // Live Array Data parsed out for the custom ScrollView Grid Row Mapping Table
    const [activeTableData, setActiveTableData] = useState<TableRowData[]>([]);

    // Mutation 1: Fetch Plants List
    const plantMutation = useMutation({
        mutationFn: getPlant,
        onSuccess: (data) => {
            if (!data || !Array.isArray(data)) {
                console.error("Invalid plant API response");
                return;
            }
            const plantList = data.map((item) => ({
                label: item.plant,
                value: item.plant.toLowerCase(),
            }));
            if (plantList.length > 0) {
                setPlant(plantList);
                setSelectedPlant(plantList[0]);
            }
        },
    });

    useEffect(() => {
        plantMutation.mutate();
    }, []);

    // Mutation 2: Fetch Units List based on Selected Plant
    const unitMutation = useMutation({
        mutationFn: () => getUnit(selectedPlant.value),
        onSuccess: (data) => {
            if (!data || !Array.isArray(data)) {
                console.error("Invalid unit API response");
                return;
            }
            const unitList = data.map((item) => ({
                label: item.Unit,
                value: item.Unit,
            }));
            setUnit(unitList);
            if (unitList.length > 0) {
                setSelectedUnit(unitList[0]);
            } else {
                setSelectedUnit({ label: 'Unit', value: '' });
            }
        }
    });

    useEffect(() => {
        if (selectedPlant.value) {
            unitMutation.mutate();
        }
    }, [selectedPlant.value]);

    // Mutation 3: Fetch Data & Calculate Live Operational KPIs
    const metricsMutation = useMutation({
        mutationFn: () => bunkerTableData(selectedPlant.value, selectedUnit.value, selectedPeriod.value),
        onSuccess: (data) => {
            if (!data) return;

            // Extract values and fall back safely if data is missing/malformed
            const coalConsumptionRaw = data.total_for_month?.TotalCoalConsumption || "0";
            const afbCvRaw = data.total_for_month?.TotalAFBCV || "0";

            const coalConsum = parseFloat(coalConsumptionRaw) || 0;
            const afbCv = parseFloat(afbCvRaw) || 0;

            // Process dynamic calculations safely
            setTotalGeneration(coalConsum); 
            setTotalGainLoss(afbCv * 0.05); 
            setPlf(coalConsum > 0 ? (afbCv / coalConsum) * 100 : 0); 
            setLoadability(afbCv); 

            // Extract array values for item lists dynamically
            if (data.data && Array.isArray(data.data)) {
                setActiveTableData(data.data);
            } else {
                setActiveTableData([]);
            }
        },
        onError: (error) => {
            console.error("Metrics layout pipeline failure", error);
            setActiveTableData([]);
        }
    });

    // React cleanly to any filter combinations changing
    useEffect(() => {
        if (selectedPlant.value && selectedUnit.value && selectedPeriod.value) {
            metricsMutation.mutate();
        }
    }, [selectedPlant.value, selectedUnit.value, selectedPeriod.value]);

    return (
        <View style={styles.container}>
            {/* Header section */}
            <LinearGradient colors={['#0077B6', '#0095DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
                <TouchableOpacity style={styles.iconBtn}>
                    <Ionicons name="arrow-back" size={22} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>BUNKER</Text>
                <TouchableOpacity style={styles.iconBtn}>
                    <Ionicons name="log-out-outline" size={22} color="#FFF" />
                </TouchableOpacity>
            </LinearGradient>

            {/* Scrollable Container Content */}
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentInner}>
                
                {/* Visual Analytics KPI Dashboard Display Card */}
                <LinearGradient colors={['#0077B6', '#0095DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.kpiCard}>
                    <View style={styles.leftSection}>
                        <View style={styles.yearBadge}>
                            <Text style={styles.yearBadgeText}>FY 2024–25</Text>
                        </View>
                        <Text style={styles.target}>
                            {metricsMutation.isPending ? "Loading..." : totalGeneration.toFixed(2)}
                        </Text>
                        <View style={styles.divider} />
                        <View style={styles.gainLossRow}>
                            <View style={styles.gainLossDot} />
                            <Text style={styles.gainLossLabel}>Gain/Loss</Text>
                            <Text style={styles.gainLossValue}>
                                {metricsMutation.isPending ? "..." : totalGainLoss.toFixed(2)}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.circleWrapper}>
                        <View style={styles.circleRing}>
                            <View style={styles.circleInner}>
                                <Text style={styles.circleLabel}>Current{'\n'}Generation</Text>
                                <Text style={styles.circleValue}>
                                    {metricsMutation.isPending ? "..." : totalGeneration.toFixed(0)}
                                </Text>
                                <Text style={styles.circleUnit}>MW</Text>
                            </View>
                        </View>
                    </View>
                </LinearGradient>

                {/* Filter Controls Workspace Grid */}
                <View style={styles.filterSection}>
                    <View style={styles.filterRow}>

                        {/* Entity Selector Dropdown */}
                        <TouchableOpacity style={styles.dropdown} onPress={() => setShowPlantDropdown(true)}>
                            <Text style={styles.dropdownLabel}>Entity</Text>
                            <Text style={styles.dropdownText} numberOfLines={1}>{selectedPlant.label}</Text>
                            <Ionicons name="chevron-down" size={16} color="#0095DA" />

                            <Modal visible={showPlantDropdown} transparent={true} animationType="none" onRequestClose={() => setShowPlantDropdown(false)}>
                                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowPlantDropdown(false)}>
                                    <View style={[styles.modalDropdownContainer, { left: '6%' }]}>
                                        <ScrollView showsVerticalScrollIndicator={true}>
                                            {plant.map((item) => (
                                                <TouchableOpacity key={item.value} style={styles.modalItemBtn} onPress={() => { setSelectedPlant(item); setShowPlantDropdown(false); }}>
                                                    <Text style={styles.modalItemText}>{item.label}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </ScrollView>
                                    </View>
                                </TouchableOpacity>
                            </Modal>
                        </TouchableOpacity>

                        {/* Period Options Selector Dropdown */}
                        <TouchableOpacity style={styles.dropdown} onPress={() => setShowPeriodDropdown(true)}>
                            <Text style={styles.dropdownLabel}>Period</Text>
                            <Text style={styles.dropdownText} numberOfLines={1}>{selectedPeriod.label}</Text>
                            <Ionicons name="chevron-down" size={16} color="#0095DA" />

                            <Modal visible={showPeriodDropdown} transparent={true} animationType="none" onRequestClose={() => setShowPeriodDropdown(false)}>
                                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowPeriodDropdown(false)}>
                                    <View style={[styles.modalDropdownContainer, { right: '6%' }]}>
                                        <ScrollView showsVerticalScrollIndicator={true}>
                                            {periodOptions.map((item) => (
                                                <TouchableOpacity key={item.value} style={styles.modalItemBtn} onPress={() => { setSelectedPeriod(item); setShowPeriodDropdown(false); }}>
                                                    <Text style={styles.modalItemText}>{item.label}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </ScrollView>
                                    </View>
                                </TouchableOpacity>
                            </Modal>
                        </TouchableOpacity>
                    </View>

                    {/* Unit Selector Row Component */}
                    <View style={styles.filterRow}>
                        <TouchableOpacity style={styles.dropdown} onPress={() => setShowUnitDropdown(true)}>
                            <Text style={styles.dropdownLabel}>Unit</Text>
                            <Text style={styles.dropdownText} numberOfLines={1}>
                                {selectedUnit.label || "No Units Found"}
                            </Text>
                            <Ionicons name="chevron-down" size={16} color="#0095DA" />

                            <Modal visible={showUnitDropdown} transparent={true} animationType="none" onRequestClose={() => setShowUnitDropdown(false)}>
                                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowUnitDropdown(false)}>
                                    <View style={[styles.modalDropdownContainer, { left: '6%', top: 350 }]}>
                                        <ScrollView showsVerticalScrollIndicator={true}>
                                            {unit.length === 0 || (unit.length === 1 && unit[0].value === "") ? (
                                                <Text style={styles.emptyUnitText}>Select an entity first</Text>
                                            ) : (
                                                unit.map((item) => (
                                                    <TouchableOpacity key={item.value} style={styles.modalItemBtn} onPress={() => { setSelectedUnit(item); setShowUnitDropdown(false); }}>
                                                        <Text style={styles.modalItemText}>{item.label}</Text>
                                                    </TouchableOpacity>
                                                ))
                                            )}
                                        </ScrollView>
                                    </View>
                                </TouchableOpacity>
                            </Modal>
                        </TouchableOpacity>
                        <View style={{ flex: 1 }} />
                    </View>
                </View>

                {/* Loading Spinner for global metrics calculation */}
                {metricsMutation.isPending && (
                    <ActivityIndicator size="small" color="#0095DA" style={{ marginBottom: 15 }} />
                )}

                {/* Performance Table Matrix Section */}
                <ScrollView horizontal={true} showsHorizontalScrollIndicator={true} style={styles.horizontalTableContainer}>
                    <View style={styles.tableMatrixStructureBody}>
                        
                        {/* Table Header Layout Row */}
                        <View style={styles.tableMainHeaderTitleStripRow}>
                            <Text style={[styles.tableHeaderCellElementText, { width: 100 }]}>Period</Text>
                            <Text style={[styles.tableHeaderCellElementText, { width: 80, textAlign: 'center' }]}>AFB_CV</Text>
                            <Text style={[styles.tableHeaderCellElementText, { width: 100, textAlign: 'center' }]}>Coal Consumption</Text>
                        </View>

                        {/* Empty state view wrapper when no data is returned */}
                        {activeTableData.length === 0 && !metricsMutation.isPending && (
                            <View style={styles.emptyTableStateContainer}>
                                <Text style={{ color: '#8AAFC7', fontSize: 13, fontWeight: '600' }}>No records found</Text>
                            </View>
                        )}

                        {/* Live Iterator Data Mapping */}
                        {activeTableData.map((row, index) => (
                            <View key={index} style={styles.tableMatrixDataBodyRow}>
                                <Text style={[styles.tableRowCellBodyElementText, { width: 80 }]} numberOfLines={1}>
                                    {row.Period}
                                </Text>
                                <Text style={[styles.tableRowCellBodyElementText, { width: 80, textAlign: 'center' }]} numberOfLines={1}>
                                    {parseFloat(row.AFB_CV).toFixed(2)}
                                </Text>
                                <Text style={[styles.tableRowCellBodyElementText, { width: 160, textAlign: 'center' }]} numberOfLines={1}>
                                    {parseFloat(row.CoalConsumption).toFixed(2)}
                                </Text>
                            </View>
                        ))}
                    </View>
                </ScrollView>
               
            </ScrollView>
        </View>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#EBF5FB',
    },
    header: {
        paddingTop: 40,
        paddingHorizontal: 20,
        paddingBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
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
        fontSize: 17,
        fontWeight: '900',
        letterSpacing: 1.0,
    },
    content: {
        flex: 1,
        backgroundColor: '#F0F6FA',
    },
    contentInner: {
        padding: 18,
        paddingBottom: 40,
    },
    kpiCard: {
        flexDirection: 'row',
        borderRadius: 22,
        padding: 22,
        marginBottom: 20,
        shadowColor: '#0077B6',
        shadowOpacity: 0.25,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 6 },
        elevation: 8,
    },
    leftSection: {
        flex: 1,
        paddingRight: 12,
    },
    yearBadge: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 4,
        marginBottom: 14,
    },
    yearBadgeText: {
        color: '#FFF',
        fontSize: 13,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    target: {
        color: '#FFF',
        fontSize: 26,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.25)',
        marginVertical: 16,
    },
    gainLossRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    gainLossDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#dffc3c',
    },
    gainLossLabel: {
        color: 'rgba(255,255,255,0.78)',
        fontSize: 13,
        marginRight: 4,
    },
    gainLossValue: {
        color: '#dffc3c',
        fontSize: 20,
        fontWeight: '700',
    },
    circleWrapper: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    circleRing: {
        width: 110,
        height: 110,
        borderRadius: 55,
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.6)',
        backgroundColor: 'rgba(255,255,255,0.12)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    circleInner: {
        alignItems: 'center',
    },
    circleLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 11,
        textAlign: 'center',
        lineHeight: 15,
        marginBottom: 2,
    },
    circleValue: {
        color: '#dffc3c',
        fontSize: 20,
        fontWeight: '800',
    },
    circleUnit: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 11,
        marginTop: 2,
    },
    filterSection: {
        backgroundColor: '#FFF',
        borderRadius: 18,
        padding: 16,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    filterRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12,
    },
    dropdown: {
        flex: 1,
        backgroundColor: '#F4F9FD',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#D6EDFB',
    },
    dropdownLabel: {
        fontSize: 10,
        color: '#8AAFC7',
        fontWeight: '600',
        marginRight: 6,
        letterSpacing: 0.5,
    },
    dropdownText: {
        flex: 1,
        fontSize: 13,
        fontWeight: '600',
        color: '#1A3A52',
    },
    summaryRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 20,
    },
    summaryChip: {
        flex: 1,
        backgroundColor: '#FFF',
        borderRadius: 14,
        padding: 14,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
        borderTopWidth: 3,
        borderTopColor: '#0095DA',
    },
    chipLabel: {
        fontSize: 11,
        color: '#8AAFC7',
        fontWeight: '700',
        letterSpacing: 0.8,
        marginBottom: 4,
    },
    chipValue: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1A3A52',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    modalDropdownContainer: {
        backgroundColor: '#FFF',
        borderRadius: 10,
        padding: 10,
        position: 'absolute',
        top: 240,       
        width: '43%',   
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
        maxHeight: 200, 
    },
    modalItemBtn: {
        paddingVertical: 12,
        paddingHorizontal: 5,
        borderBottomWidth: 0.5,
        borderBottomColor: '#F0F6FA',
    },
    modalItemText: {
        color: '#1A3A52',
        fontSize: 13,
        fontWeight: '600',
    },
    emptyUnitText: {
        textAlign: 'center',
        color: '#8AAFC7',
        fontSize: 12,
        paddingVertical: 10,
    },
    horizontalTableContainer: {
        backgroundColor: '#FFF',
        borderRadius: 18,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    tableMatrixStructureBody: {
        flexDirection: 'column',
    },
    tableMainHeaderTitleStripRow: {
        flexDirection: 'row',
        borderBottomWidth: 2,
        borderBottomColor: '#F0F6FA',
        paddingBottom: 10,
        marginBottom: 8,
    },
    tableHeaderCellElementText: {
        fontSize: 10,
        color: '#8AAFC7',
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    tableMatrixDataBodyRow: {
        flexDirection: 'row',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F6FA',
        alignItems: 'center',
    },
    tableRowCellBodyElementText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1A3A52',
    },
    emptyTableStateContainer: {
        paddingVertical: 30,
        alignItems: 'center',
        justifyContent: 'center',
        width: 200,
    },
});