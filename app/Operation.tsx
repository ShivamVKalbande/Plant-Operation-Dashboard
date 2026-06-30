import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMutation } from '@tanstack/react-query';
import { getPlant, getUnit, postOperation, postSimulation } from './api/operations';
import EditableMetric from './EditableMetric';

interface DropdownItem {
    label: string;
    value: string;
}

export default function OperationsScreen() {
    // Dropdown and UI Visibility States
    const [showPeriodDropdown, setShowPeriodDropdown] = useState(false);
    const [showTariffDropdown, setShowTariffDropdown] = useState(false);
    const [showPlantDropdown, setShowPlantDropdown] = useState(false);

    const [plant, setPlant] = useState<DropdownItem[]>([{ label: "MAHAGENCO", value: "" }]);
    const [unit, setUnit] = useState<DropdownItem[]>([{ label: "Unit", value: "" }]);

    const periodOptions = [
        { label: 'Year', value: 'year' },
        { label: 'Month', value: 'month' },
        { label: 'Day', value: 'day' },
    ];
    const tariffOptions = [

        { label: 'Tariff 1', value: 'tariff1' },
        { label: 'Tariff 2', value: 'tariff2' },
    ];

    // Selected Dropdown Trackers
    const [selectedPlant, setSelectedPlant] = useState<DropdownItem>({ label: 'MAHAGENCO', value: '' });
    const [selectedUnit, setSelectedUnit] = useState<DropdownItem>({ label: 'Unit', value: '' });
    const [selectedPeriod, setSelectedPeriod] = useState<DropdownItem>({ label: 'Year', value: 'year' });
    const [selectedTariff, setSelectedTariff] = useState<DropdownItem>({ label: 'Select Tariff', value: '' });
    const [selectedItem, setSelectedItem] = useState(plant[0]);

    // Main KPI Performance Metrics
    const [totalGeneration, setTotalGeneration] = useState(0);
    const [loadability, setLoadability] = useState(0);
    const [plf, setPlf] = useState(0);
    const [totalGainLoss, setTotalGainLoss] = useState(0);

    // AVF State Metrics
    const [avfCurrent, setAvfCurrent] = useState(0);
    const [avfTarget, setAvfTarget] = useState(0);
    const [avfGainLoss, setAvfGainLoss] = useState(0);

    // SOC State Metrics
    const [socCurrent, setSocCurrent] = useState(0);
    const [socTarget, setSocTarget] = useState(0);
    const [socGainLoss, setSocGainLoss] = useState(0);

    // APC State Metrics
    const [apcCurrent, setApcCurrent] = useState(0);
    const [apcTarget, setApcTarget] = useState(0);
    const [apcGainLoss, setApcGainLoss] = useState(0);

    // SHR State Metrics (Placeholder defaults if missing from payload response)
    const [shrCurrent, setShrCurrent] = useState(45);
    const [shrTarget, setShrTarget] = useState(45);
    const [shrGainLoss, setShrGainLoss] = useState(225);
    const [showUnitDropdown, setShowUnitDropdown] = useState(false);
    // Fetch Plants List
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
            setPlant(plantList);
        },
    });

    useEffect(() => {
        plantMutation.mutate();
    }, []);

    // Fetch Units List based on Selected Plant
    const unitMutation = useMutation({
        mutationFn: () => getUnit(selectedPlant.value),
        onSuccess: (data) => {
            if (!data || !Array.isArray(data)) {
                console.error("Invalid unit API response");
                return;
            }
            const unitList = data.map((item) => ({
                label: item.Unit,
                value: item.Unit.toLowerCase(),
            }));
            setUnit(unitList);
        }
    });

    useEffect(() => {
        if (selectedPlant.value) {
            setSelectedUnit({ label: 'Unit', value: '' });
            unitMutation.mutate();
        }
    }, [selectedPlant.value]);

    // Operations Post Mutation Hook
    const operationMutation = useMutation({
        mutationFn: () =>
            postOperation(
                'mahagenco',
                selectedPeriod.value,
                selectedPlant.value,
                selectedTariff.value,
                selectedUnit.value
            ),
        onSuccess: (data) => {
            if (!data) return;

            // Global KPI Cards
            setTotalGeneration(data.TotalGeneration || 0);
            setLoadability(data.loadability || 0);
            setPlf(data.PLF || 0);
            setTotalGainLoss(data.totalGainLoss || 0);

            // AVF Metric Mapping (Parsing Strings to Floats)
            setAvfCurrent(parseFloat(data.AVF_current) || 0);
            setAvfTarget(parseFloat(data.AVF_target) || 0);
            setAvfGainLoss(parseFloat(data.AVF_gain_loss) || 0);

            // SOC Metric Mapping
            setSocCurrent(parseFloat(data.SOC_current) || 0);
            setSocTarget(parseFloat(data.SOC_target) || 0);
            setSocGainLoss(parseFloat(data.SOC_gain_loss) || 0);

            // APC Metric Mapping
            setApcCurrent(parseFloat(data.APC_current) || 0);
            setApcTarget(parseFloat(data.APC_target) || 0);
            setApcGainLoss(parseFloat(data.APC_gain_loss) || 0);
        }
    });

    useEffect(() => {
        if (selectedPlant.value || selectedPeriod.value || selectedTariff.value || selectedUnit.value) {
            operationMutation.mutate();
        }
    }, [selectedPlant.value, selectedPeriod.value, selectedTariff.value, selectedUnit.value]);

    // Simulation Mutation Update Trigger
    const simulationMutation = useMutation({
        mutationFn: postSimulation,
        onSuccess: (data) => {
            setTotalGainLoss(data.TotalGeration_Gain_loss || 0);
        }
    });

    const handleSimulation = (source: string, value: number) => {
        simulationMutation.mutate({
            duration: selectedPeriod.value,
            Plant: selectedPlant.value,
            tariff: selectedTariff.value,
            unit: selectedUnit.value,
            Source: source,
            Current: value,
        });
    };

    return (
        <View style={styles.container}>
            {/* Header section */}
            <LinearGradient colors={['#0077B6', '#0095DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
                <TouchableOpacity style={styles.iconBtn}>
                    <Ionicons name="arrow-back" size={22} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>OPERATIONS</Text>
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
                        <TouchableOpacity onPress={() => setSelectedPlant({ label: 'MAHAGENCO', value: 'mahagenco' })}>
                            <Text style={styles.target}>{totalGeneration.toFixed(2)}</Text>
                        </TouchableOpacity>
                        <View style={styles.divider} />
                        <View style={styles.gainLossRow}>
                            <View style={styles.gainLossDot} />
                            <Text style={styles.gainLossLabel}>Gain/Loss</Text>
                            <Text style={styles.gainLossValue}>{totalGainLoss.toFixed(2)}</Text>
                        </View>
                    </View>

                    <View style={styles.circleWrapper}>
                        <View style={styles.circleRing}>
                            <View style={styles.circleInner}>
                                <Text style={styles.circleLabel}>Current{'\n'}Generation</Text>
                                <Text style={styles.circleValue}>{totalGeneration.toFixed(0)}</Text>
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
                            <Text style={styles.dropdownText}>{selectedPlant.label}</Text>
                            <Ionicons name="chevron-down" size={16} color="#0095DA" />

                            <Modal visible={showPlantDropdown} transparent={true} animationType="none" onRequestClose={() => setShowPlantDropdown(false)}>
                                <TouchableOpacity style={{ flex: 1, backgroundColor: 'transparent' }} activeOpacity={1} onPress={() => setShowPlantDropdown(false)}>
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
                            <Text style={styles.dropdownText}>{selectedPeriod.label}</Text>
                            <Ionicons name="chevron-down" size={16} color="#0095DA" />

                            <Modal visible={showPeriodDropdown} transparent={true} animationType="none" onRequestClose={() => setShowPeriodDropdown(false)}>
                                <TouchableOpacity style={{ flex: 1, backgroundColor: 'transparent' }} activeOpacity={1} onPress={() => setShowPeriodDropdown(false)}>
                                    <View style={[styles.modalDropdownContainer, { right: '6%' }]}>
                                        {periodOptions.map((item) => (
                                            <TouchableOpacity key={item.value} style={styles.modalItemBtn} onPress={() => { setSelectedPeriod(item); setShowPeriodDropdown(false); }}>
                                                <Text style={styles.modalItemText}>{item.label}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </TouchableOpacity>
                            </Modal>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.filterRow}>
                        <TouchableOpacity style={styles.dropdown} onPress={() => setShowTariffDropdown(true)}>
                            <Text style={styles.dropdownLabel}>Tariff</Text>
                            <Text style={styles.dropdownText}>{selectedTariff.label}</Text>
                            <Ionicons name="chevron-down" size={16} color="#0095DA" />

                            <Modal visible={showTariffDropdown} transparent={true} animationType="none" onRequestClose={() => setShowTariffDropdown(false)}>
                                <TouchableOpacity style={{ flex: 1, backgroundColor: 'transparent' }} activeOpacity={1} onPress={() => setShowTariffDropdown(false)}>
                                    <View style={[styles.modalDropdownContainer, { right: '6%' }]}>
                                        {tariffOptions.map((item) => (
                                            <TouchableOpacity key={item.value} style={styles.modalItemBtn} onPress={() => { setSelectedTariff(item); setShowTariffDropdown(false); }}>
                                                <Text style={styles.modalItemText}>{item.label}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </TouchableOpacity>
                            </Modal>
                        </TouchableOpacity>
                        {/* Unit Dropdown Selector Field */}
                        <TouchableOpacity
                            style={styles.dropdown}
                            onPress={() => {
                                // Only allow opening if a plant has been selected first
                                if (selectedPlant.value) {
                                    setShowUnitDropdown(true);
                                }
                            }}
                        >
                            <Text style={styles.dropdownLabel}>Unit</Text>
                            <Text style={styles.dropdownText}>{selectedUnit.label}</Text>
                            <Ionicons name="chevron-down" size={16} color="#0095DA" />

                            {/* Dropdown Overlay Layer */}
                            <Modal
                                visible={showUnitDropdown}
                                transparent={true}
                                animationType="none"
                                onRequestClose={() => setShowUnitDropdown(false)}
                            >
                                {/* Full-screen touchable area to close the dropdown when clicking outside */}
                                <TouchableOpacity
                                    style={{ flex: 1, backgroundColor: 'transparent' }}
                                    activeOpacity={1}
                                    onPress={() => setShowUnitDropdown(false)}
                                >
                                    {/* Dropdown Card Positioned Under Column 2 (Bottom Right Grid) */}
                                    <View style={[styles.modalDropdownContainer, { right: '6%', top: 345 }]}>
                                        <ScrollView showsVerticalScrollIndicator={true}>
                                            {unit.map((item) => (
                                                <TouchableOpacity
                                                    key={item.value}
                                                    style={styles.modalItemBtn}
                                                    onPress={() => {
                                                        setSelectedUnit(item);
                                                        setShowUnitDropdown(false);
                                                    }}
                                                >
                                                    <Text style={styles.modalItemText}>{item.label}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </ScrollView>
                                    </View>
                                </TouchableOpacity>
                            </Modal>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Detail Section Display Fields */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Detail Chart</Text>
                    <TouchableOpacity style={styles.exportBtn}>
                        <Ionicons name="download-outline" size={16} color="#0095DA" />
                        <Text style={styles.exportText}>Export</Text>
                    </TouchableOpacity>
                </View>

                {/* Performance Summary Grid Metrics */}
                <View style={styles.summaryRow}>
                    <View style={styles.summaryChip}>
                        <Text style={styles.chipLabel}>Gen</Text>
                        <Text style={styles.chipValue}>{totalGeneration.toFixed(2)}</Text>
                    </View>
                    <View style={styles.summaryChip}>
                        <Text style={styles.chipLabel}>PLF</Text>
                        <Text style={styles.chipValue}>{plf.toFixed(2)}</Text>
                    </View>
                    <View style={styles.summaryChip}>
                        <Text style={styles.chipLabel}>Loadability</Text>
                        <Text style={styles.chipValue}>{loadability.toFixed(2)}</Text>
                    </View>
                </View>

                {/* Editable Parametric Interactive Cards Mapping Target Object Attributes */}
                <EditableMetric title="AVF" target={avfTarget} actual={avfCurrent} gainLoss={avfGainLoss} initialValue={avfCurrent} onSave={(value) => handleSimulation('avf', value)} />
                <EditableMetric title="SOC" target={socTarget} actual={socCurrent} gainLoss={socGainLoss} initialValue={socCurrent} onSave={(value) => handleSimulation('soc', value)} />
                <EditableMetric title="APC" target={apcTarget} actual={apcCurrent} gainLoss={apcGainLoss} initialValue={apcCurrent} onSave={(value) => handleSimulation('apc', value)} />
                <EditableMetric title="SHR" target={0} actual={0} gainLoss={0} initialValue={0} onSave={(value) => handleSimulation('shr', value)} />
                <EditableMetric title="CV-Commercial" target={0} actual={0} gainLoss={0} initialValue={0} onSave={(value) => handleSimulation('cv-commercial', value)} />
                <EditableMetric title="TL" target={0} actual={0} gainLoss={0} initialValue={0} onSave={(value) => handleSimulation('tl', value)} />
            </ScrollView>
        </View>
    );
}

// Maintain your standard Stylesheets below as they were structurally safe...

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#EBF5FB',
    },

    header: {
        paddingTop: 20,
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

    // KPI Card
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

    label: {
        color: 'rgba(255,255,255,0.78)',
        fontSize: 13,
        marginBottom: 4,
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

    // Filters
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

    // Detail Chart
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#1A3A52',
        letterSpacing: -0.3,
    },

    exportBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#EBF5FB',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },

    exportText: {
        fontSize: 13,
        color: '#0095DA',
        fontWeight: '600',
    },

    // Summary Chips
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
    modalDropdownContainer: {
        backgroundColor: '#FFF',
        borderRadius: 10,
        padding: 10,
        position: 'absolute',
        top: 290,       // Adjust up/down if your phone status bar or top card heights vary
        width: '43%',   // Matches approximate width percentage of your input grid cells
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
        maxHeight: 250, // Prevents a long API list from running off-screen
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
});