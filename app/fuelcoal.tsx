import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Dimensions,
    Platform,
    Modal,
    FlatList,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useRoute } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';

// API services from previous context
import { getPlant, getUnit } from './api/operations';
import { getFuel, getFuelSimulation } from './api/fuel';

import EditableMetric from './EditableMetric';

type Option = { label: string; value: string };

export default function FuelCoalScreen() {
    const router = useRouter();
    const route = useRoute();

    // 1. Process initial route optimization parameters
    const {
        bestQuantity: initialBestQuantity = '',
        bestRate: initialBestRate = '',
        bestGCV: initialBestGCV = '',
        simulationMode: initialSimulationMode = false
    } = (route.params || {}) as any;

    const [bestRate, setBestRate] = useState(initialBestRate || '');
    const [bestQuantity, setBestQuantity] = useState(initialBestQuantity || '');
    const [bestGCV, setBestGCV] = useState(initialBestGCV || '');

    // Track active mode tab: 'simulation' or 'optimisation'
    const [activeTab, setActiveTab] = useState<'simulation' | 'optimisation'>(
        initialSimulationMode ? 'simulation' : 'simulation'
    );
    const [simulationButton, setSimulationButton] = useState(initialSimulationMode);

    // 2. Dropdown Filter State definitions
    const [plant, setPlant] = useState<Option[]>([{ label: "BTPS", value: "BTPS" }]);
    const duration = useMemo<Option[]>(() => [
        { label: "Year", value: "year" },
        { label: "Month", value: "month" },
        { label: "Day", value: "day" },
    ], []);

    const tariff: Option[] = [
        { label: "Select Tariff", value: "" },
        { label: "Tariff 1", value: "tariff1" },
        { label: "Tariff 2", value: "tariff2" },
    ];
    const [unit, setUnit] = useState<Option[]>([{ label: "UNIT03", value: "UNIT03" }]);

    const [selectedItem, setSelectedItem] = useState<Option>(plant[0]);
    const [selectedItemTime, setSelectedItemTime] = useState<Option>(duration[0]);
    const [selectedTariff, setSelectedTariff] = useState<Option>(tariff[0]);
    const [selectedUnit, setSelectedUnit] = useState<Option>(unit[0]);

    // 2b. Shared picker modal state — drives Entity / Period / Tariff / Unit selection
    const [activePicker, setActivePicker] = useState<null | 'plant' | 'unit' | 'tariff' | 'period'>(null);

    const openPicker = (picker: 'plant' | 'unit' | 'tariff' | 'period') => setActivePicker(picker);
    const closePicker = () => setActivePicker(null);

    const pickerOptionsMap: Record<'plant' | 'unit' | 'tariff' | 'period', Option[]> = {
        plant,
        unit,
        tariff,
        period: duration,
    };
    const pickerOptions = activePicker ? pickerOptionsMap[activePicker] : [];

    const pickerTitleMap: Record<'plant' | 'unit' | 'tariff' | 'period', string> = {
        plant: 'Select Entity',
        unit: 'Select Unit',
        tariff: 'Select Tariff',
        period: 'Select Period',
    };

    const handlePickerSelect = (item: Option) => {
        if (activePicker === 'plant') setSelectedItem(item);
        if (activePicker === 'unit') setSelectedUnit(item);
        if (activePicker === 'tariff') setSelectedTariff(item);
        if (activePicker === 'period') setSelectedItemTime(item);
        closePicker();
    };

    // 3. Centralized Metrics Value state matching your previous implementation
    const [sliderValues, setSliderValues] = useState({
        gross: 0, minGross: 0, maxGross: 100,
        apc: 0, minApc: 0, maxApc: 100, apcPercent: 0,
        netGeneration: 0,
        soc: 0, minSoc: 0, maxSoc: 100, socKwh: 0,
        coalFactor: 0,
        domestic: 0, minDomestic: 0, maxDomestic: 100,
        wash: 0, minWash: 0, maxWash: 100,
        import: 0, minImport: 0, maxImport: 100,
        ldo: 0, minLdo: 0, maxLdo: 100,
        fo: 0, minFo: 0, maxFo: 100,
        domesticKcal: 0, minDomesticKcal: 0, maxDomesticKcal: 100,
        washKcal: 0, minWashKcal: 0, maxWashKcal: 100,
        importKcal: 0, minImportKcal: 0, maxImportKcal: 100,
        ldoKcal: 0, minLdoKcal: 0, maxLdoKcal: 100,
        foKcal: 0, minFoKcal: 0, maxFoKcal: 100,
        domesticMt: 0, minDomesticMt: 0, maxDomesticMt: 100,
        washMt: 0, minWashMt: 0, maxWashMt: 100,
        importMt: 0, minImportMt: 0, maxImportMt: 100,
        ldoKl: 0, minLdoKl: 0, maxLdoKl: 100,
        foKl: 0, minFoKl: 0, maxFoKl: 100,
        other: 0, minOther: 0, maxOther: 100,
        heatRateKcal: 0,
        ldoHeatContentMKcal: 0,
        foHeatContentMKCal: 0,
        coalMKCal: 0,
        TotalMKCal: 0,
        coalMt: 0,
        totalCost: 0,
        genCost: 0,
        energyKwh: 0,
    });

    // 4. API Mutations integrations
    const getPlantMutation = useMutation({
        mutationFn: () => getPlant(),
        onSuccess: (data) => {
            if (!data || !Array.isArray(data)) return;
            const plantList: Option[] = data.map((item: { plant: string }) => ({
                label: item.plant,
                value: item.plant,
            }));
            if (plantList.length > 0) {
                setPlant(plantList);
                setSelectedItem(plantList[0]);
            }
        },
    });

    const getUnitMutation = useMutation({
        mutationFn: () => getUnit(selectedItem?.value),
        onSuccess: (data) => {
            if (!data || !Array.isArray(data)) return;
            const unitList: Option[] = data.map((item: { Unit: string }) => ({
                label: item.Unit,
                value: item.Unit,
            }));
            if (unitList.length > 0) {
                setUnit(unitList);
                setSelectedUnit(unitList[0]);
            } else {
                // No units returned for this plant — reset gracefully instead of keeping stale data
                setUnit([]);
                setSelectedUnit({ label: 'No Units', value: '' });
            }
        }
    });

    const operationMutation = useMutation({
        mutationFn: () => getFuel(selectedItem?.value, selectedUnit?.value, selectedTariff?.value),
        onSuccess: (data) => {
            if (!data) return;
            setSliderValues(prev => ({
                ...prev,
                gross: data.Gross_Generation_MU,
                maxGross: data.Gross_Generation_MU * 2,
                minGross: data.Gross_Generation_MU / 2,
                apc: data.APC_MU,
                maxApc: data.APC_MU * 2,
                minApc: data.APC_MU / 2,
                apcPercent: data.Apc_Percent,
                netGeneration: data.Net_Generation_MU,
                soc: data.SOC_KL,
                maxSoc: data.SOC_KL * 2,
                minSoc: data.SOC_KL / 2,
                socKwh: data.SOC_ml_Kwh,
                coalFactor: data.Coal_Factor_Kg_Kwh,
                domestic: data.Domestic_Rs_MT,
                maxDomestic: data.Domestic_Rs_MT * 2,
                minDomestic: data.Domestic_Rs_MT / 2,
                wash: data.Wash_Coal_Rs_MT,
                maxWash: data.Wash_Coal_Rs_MT * 2,
                minWash: data.Wash_Coal_Rs_MT / 2,
                import: data.Import_Rs_MT,
                maxImport: data.Import_Rs_MT * 2,
                minImport: data.Import_Rs_MT / 2,
                ldo: data.LDO_Rs_KL,
                maxLdo: data.LDO_Rs_KL * 2,
                minLdo: data.LDO_Rs_KL / 2,
                fo: data.FO_Rs_KL,
                maxFo: data.FO_Rs_KL * 2,
                minFo: data.FO_Rs_KL / 2,
                domesticKcal: data.Domestic_Kcal_Kg,
                maxDomesticKcal: data.Domestic_Kcal_Kg * 2,
                minDomesticKcal: data.Domestic_Kcal_Kg / 2,
                washKcal: data.Wash_Coal_Kcal_Kg,
                maxWashKcal: data.Wash_Coal_Kcal_Kg * 2,
                minWashKcal: data.Wash_Coal_Kcal_Kg / 2,
                importKcal: data.Imported_Coal_CV,
                maxImportKcal: data.Imported_Coal_CV * 2,
                minImportKcal: data.Imported_Coal_CV / 2,
                ldoKcal: data.LDO_Kcal_Kg,
                maxLdoKcal: data.LDO_Kcal_Kg * 2,
                minLdoKcal: data.LDO_Kcal_Kg / 2,
                foKcal: data.FO_Kcal_Kg,
                maxFoKcal: data.FO_Kcal_Kg * 2,
                minFoKcal: data.FO_Kcal_Kg / 2,
                domesticMt: data.Domestic_MT,
                maxDomesticMt: data.Domestic_MT * 2,
                minDomesticMt: data.Domestic_MT / 2,
                washMt: data.Wash_Coal_MT,
                maxWashMt: data.Wash_Coal_MT * 2,
                minWashMt: data.Wash_Coal_MT / 2,
                importMt: data.Import_MT,
                maxImportMt: data.Import_MT * 2,
                minImportMt: data.Import_MT / 2,
                ldoKl: data.LDO_KL,
                maxLdoKl: data.LDO_KL * 2,
                minLdoKl: data.LDO_KL / 2,
                foKl: data.FO_KL,
                maxFoKl: data.FO_KL * 2,
                minFoKl: data.FO_KL / 2,
                heatRateKcal: data.Heat_Rate_Kcal_Kwh,
                ldoHeatContentMKcal: data.LDO_Heat_Content_MKCal,
                foHeatContentMKCal: data.FO_Heat_Content_MKCal,
                coalMKCal: data.Coal_Heat_Content_MKCal,
                TotalMKCal: data.Total_Heat_Content_MKCal,
                coalMt: data.Coal_Consumption_MT,
                totalCost: data.Total_Fuel_Cost_Rs_Crore,
                genCost: data.GenCostat_Gen_Terminal_Rs,
                other: data.Other_Charges_Adjustment_Rs,
                maxOther: data.Other_Charges_Adjustment_Rs * 2,
                minOther: data.Other_Charges_Adjustment_Rs / 2,
                energyKwh: data.Energy_Charges_Rs_Kwh,
            }));
        }
    });

    const fuelSimulationMutation = useMutation({
        mutationFn: () => getFuelSimulation(
            sliderValues.gross,
            sliderValues.apc,
            sliderValues.ldoKl,
            sliderValues.ldoKcal,
            sliderValues.foKcal,
            sliderValues.foKl,
            bestRate !== "" ? bestRate : sliderValues.domestic,
            bestGCV !== "" ? bestGCV : sliderValues.domesticKcal,
            sliderValues.wash,
            sliderValues.import,
            bestQuantity !== "" ? bestQuantity : sliderValues.domesticMt,
            sliderValues.washMt,
            sliderValues.importMt,
            sliderValues.ldoKl,
            sliderValues.foKl,
            selectedUnit?.value,
            selectedItem?.value,
            sliderValues.other,
            sliderValues.soc,
            sliderValues.importKcal,
            sliderValues.washKcal
        ),
        onSuccess: (data) => {
            if (!data) return;
            setSliderValues(prev => ({
                ...prev,
                apcPercent: data.APC,
                netGeneration: data.Net_Generation_MU,
                ldoHeatContentMKcal: data.LDO_Heat_Content_MKCal,
                foHeatContentMKCal: data.FO_Heat_Content_MKCal,
                coalMKCal: data.Coal_Heat_Content_MKCal,
                TotalMKCal: data.Total_Heat_Content_MKCal,
                coalMt: data.Coal_Consumption_MT,
                totalCost: data.Total_Fuel_Cost_Rs_Crore,
                energyKwh: data.Energy_Charges_Rs_Kwh,
            }));
        }
    });

    // 5. Lifecycle Synchronization Effects
    useEffect(() => {
        getPlantMutation.mutate();
    }, []);

    useEffect(() => {
        if (selectedItem?.value) {
            getUnitMutation.mutate();
        }
    }, [selectedItem?.value]);

    useEffect(() => {
        operationMutation.mutate();
    }, [selectedItem?.value, selectedTariff?.value, selectedUnit?.value]);

    useEffect(() => {
        if (simulationButton) {
            fuelSimulationMutation.mutate();
        }
    }, [simulationButton]);

    useEffect(() => {
        if (selectedTariff.value === "tariff1" || selectedTariff.value === "tariff2") {
            setSelectedUnit({ label: "All Unit", value: "" });
        }
    }, [selectedTariff]);

    useEffect(() => {
        if (selectedUnit?.value !== "") {
            setSelectedTariff({ label: "Select Tariff", value: "" });
        }
    }, [selectedUnit]);

    const handleTabChange = (tab: 'simulation' | 'optimisation') => {
        setActiveTab(tab);
        if (tab === 'optimisation') {
            router.push({
                pathname: '/fuelCombination',
                params: {
                    coalQuantity: sliderValues.domesticMt,
                    coalRate: sliderValues.domestic,
                    coalGcv: sliderValues.domesticKcal
                }
            });
        } else {
            setSimulationButton(true);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.responsiveWrapper}>
                {/* Header */}
                <LinearGradient
                    colors={['#0077B6', '#0095DA']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.header}
                >
                    <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={22} color="#FFF" />
                    </TouchableOpacity>

                    <Text style={styles.headerTitle}>Fuel/Coal</Text>

                    <TouchableOpacity style={styles.iconBtn}>
                        <Ionicons name="log-out-outline" size={22} color="#FFF" />
                    </TouchableOpacity>
                </LinearGradient>

                {/* Premium Mode Toggle Sub-Header */}
                <View style={styles.toggleBarContainer}>
                    <View style={styles.toggleTrack}>
                        <TouchableOpacity
                            style={[styles.toggleBtn, activeTab === 'simulation' && styles.activeToggleBtn]}
                            activeOpacity={0.8}
                            onPress={() => handleTabChange('simulation')}
                        >
                            <Ionicons
                                name="analytics-outline"
                                size={16}
                                color={activeTab === 'simulation' ? '#0077B6' : '#8AAFC7'}
                                style={{ marginRight: 6 }}
                            />
                            <Text style={[styles.toggleText, activeTab === 'simulation' && styles.activeToggleText]}>
                                Simulation
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.toggleBtn, activeTab === 'optimisation' && styles.activeToggleBtn]}
                            activeOpacity={0.8}
                            onPress={() => handleTabChange('optimisation')}
                        >
                            <Ionicons
                                name="leaf-outline"
                                size={16}
                                color={activeTab === 'optimisation' ? '#0077B6' : '#8AAFC7'}
                                style={{ marginRight: 6 }}
                            />
                            <Text style={[styles.toggleText, activeTab === 'optimisation' && styles.activeToggleText]}>
                                Fuel Optimisation
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Content Area */}
                <ScrollView
                    style={styles.content}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.contentInner}
                >
                    {/* KPI Card */}
                    <LinearGradient
                        colors={['#0077B6', '#0095DA']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.kpiCard}
                    >
                        <View style={styles.leftSection}>
                            <View style={styles.yearBadge}>
                                <Text style={styles.yearBadgeText}>FY 2024–25</Text>
                            </View>
                            <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '700' }}>
                                Energy Charges: {sliderValues.energyKwh} Rs./Kwh
                            </Text>
                        </View>
                    </LinearGradient>

                    {/* Filter Section with wrapping/multiline configuration */}
                    <View style={styles.filterSection}>
                        <View style={styles.filterRow}>
                            <TouchableOpacity style={styles.dropdown} onPress={() => openPicker('plant')}>
                                <View style={styles.dropdownTextContainer}>
                                    <Text style={styles.dropdownLabel}>Entity</Text>
                                    <Text style={styles.dropdownText} numberOfLines={2}>
                                        {selectedItem?.label || "MAHAGENCO"}
                                    </Text>
                                </View>
                                <Ionicons name="chevron-down" size={16} color="#0095DA" />
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.dropdown} onPress={() => openPicker('period')}>
                                <View style={styles.dropdownTextContainer}>
                                    <Text style={styles.dropdownLabel}>Period</Text>
                                    <Text style={styles.dropdownText} numberOfLines={2}>
                                        {selectedItemTime?.label || "Year"}
                                    </Text>
                                </View>
                                <Ionicons name="chevron-down" size={16} color="#0095DA" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.filterRow}>
                            <TouchableOpacity style={styles.dropdown} onPress={() => openPicker('tariff')}>
                                <View style={styles.dropdownTextContainer}>
                                    <Text style={styles.dropdownLabel}>Tariff</Text>
                                    <Text style={styles.dropdownText} numberOfLines={2}>
                                        {selectedTariff?.label || "Select Tariff"}
                                    </Text>
                                </View>
                                <Ionicons name="chevron-down" size={16} color="#0095DA" />
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.dropdown} onPress={() => openPicker('unit')}>
                                <View style={styles.dropdownTextContainer}>
                                    <Text style={styles.dropdownLabel}>Unit</Text>
                                    <Text style={styles.dropdownText} numberOfLines={2}>
                                        {selectedUnit?.label || "Unit"}
                                    </Text>
                                </View>
                                <Ionicons name="chevron-down" size={16} color="#0095DA" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* --- Metrics --- */}
                    <EditableMetric
                        title="Gross Gen"
                        target={sliderValues.minGross}
                        actual={sliderValues.maxGross}
                        gainLoss={0}
                        initialValue={sliderValues.gross}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, gross: val }))}
                    />

                    <EditableMetric
                        title="APC"
                        target={sliderValues.minApc}
                        actual={sliderValues.maxApc}
                        gainLoss={sliderValues.apcPercent}
                        initialValue={sliderValues.apc}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, apc: val }))}
                    />

                    <View style={styles.infoRowGrid}>
                        <View style={styles.infoBox}>
                            <Text style={styles.infoBoxTitle}>APC %</Text>
                            <Text style={styles.infoBoxValue}>{sliderValues.apcPercent}</Text>
                        </View>
                        <View style={styles.infoBox}>
                            <Text style={styles.infoBoxTitle}>Net Generation MU</Text>
                            <Text style={styles.infoBoxValue}>{sliderValues.netGeneration}</Text>
                        </View>
                    </View>

                    <EditableMetric
                        title="SOC"
                        target={sliderValues.minSoc}
                        actual={sliderValues.maxSoc}
                        gainLoss={sliderValues.socKwh}
                        initialValue={sliderValues.soc}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, soc: val }))}
                    />

                    <View style={styles.infoBoxFull}>
                        <Text style={styles.infoBoxTitle}>Coal Factor Kg/Kwh</Text>
                        <Text style={styles.infoBoxValue}>{sliderValues.coalFactor}</Text>
                    </View>

                    <Text style={styles.sectionDividerTitle}>Land Coal Price</Text>
                    <EditableMetric
                        title="Domestic Coal"
                        target={sliderValues.minDomestic}
                        actual={sliderValues.maxDomestic}
                        gainLoss={sliderValues.domesticKcal}
                        initialValue={sliderValues.domestic}
                        bestValue={bestRate !== "" ? Number(bestRate) : undefined}
                        bestLabel="Best Rate"
                        lowerIsBetter={true}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, domestic: val }))}
                    />

                    <EditableMetric
                        title="Wash Coal Rs/MT"
                        target={sliderValues.minWash}
                        actual={sliderValues.maxWash}
                        gainLoss={0}
                        initialValue={sliderValues.wash}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, wash: val }))}
                    />

                    <EditableMetric
                        title="Import Rs/MT"
                        target={sliderValues.minImport}
                        actual={sliderValues.maxImport}
                        gainLoss={0}
                        initialValue={sliderValues.import}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, import: val }))}
                    />

                    <Text style={styles.sectionDividerTitle}>Land Oil Price</Text>
                    <EditableMetric
                        title="LDO Rs/KL"
                        target={sliderValues.minLdo}
                        actual={sliderValues.maxLdo}
                        gainLoss={0}
                        initialValue={sliderValues.ldo}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, ldo: val }))}
                    />

                    <EditableMetric
                        title="FO Rs/KL"
                        target={sliderValues.minFo}
                        actual={sliderValues.maxFo}
                        gainLoss={0}
                        initialValue={sliderValues.fo}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, fo: val }))}
                    />

                    <Text style={styles.sectionDividerTitle}>GCV Coal</Text>
                    <EditableMetric
                        title="Domestic Kcal/Kg"
                        target={sliderValues.minDomesticKcal}
                        actual={sliderValues.maxDomesticKcal}
                        gainLoss={0}
                        initialValue={sliderValues.domesticKcal}
                        bestValue={bestGCV !== "" ? Number(bestGCV) : undefined}
                        bestLabel="Best GCV"
                        lowerIsBetter={false}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, domesticKcal: val }))}
                    />

                    <EditableMetric
                        title="Wash Coal Kcal/Kg"
                        target={sliderValues.minWashKcal}
                        actual={sliderValues.maxWashKcal}
                        gainLoss={0}
                        initialValue={sliderValues.washKcal}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, washKcal: val }))}
                    />

                    <EditableMetric
                        title="Import Kcal/Kg"
                        target={sliderValues.minImportKcal}
                        actual={sliderValues.maxImportKcal}
                        gainLoss={0}
                        initialValue={sliderValues.importKcal}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, importKcal: val }))}
                    />

                    <Text style={styles.sectionDividerTitle}>GCV - Oil</Text>
                    <EditableMetric
                        title="LDO Kcal/Kg"
                        target={sliderValues.minLdoKcal}
                        actual={sliderValues.maxLdoKcal}
                        gainLoss={0}
                        initialValue={sliderValues.ldoKcal}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, ldoKcal: val }))}
                    />

                    <EditableMetric
                        title="FO Kcal/Kg"
                        target={sliderValues.minFoKcal}
                        actual={sliderValues.maxFoKcal}
                        gainLoss={0}
                        initialValue={sliderValues.foKcal}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, foKcal: val }))}
                    />

                    <View style={styles.infoBoxFull}>
                        <Text style={styles.infoBoxTitle}>Heat Rate Kcal/Kwh</Text>
                        <Text style={styles.infoBoxValue}>0.0</Text>
                    </View>

                    <Text style={styles.sectionDividerTitle}>Consumption</Text>
                    <EditableMetric
                        title="Domestic MT"
                        target={sliderValues.minDomesticMt}
                        actual={sliderValues.maxDomesticMt}
                        gainLoss={0}
                        initialValue={sliderValues.domesticMt}
                        bestValue={bestQuantity !== "" ? Number(bestQuantity) : undefined}
                        bestLabel="Best Qty"
                        lowerIsBetter={true}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, domesticMt: val }))}
                    />

                    <EditableMetric
                        title="Wash Coal MT"
                        target={sliderValues.minWashMt}
                        actual={sliderValues.maxWashMt}
                        gainLoss={0}
                        initialValue={sliderValues.washMt}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, washMt: val }))}
                    />

                    <EditableMetric
                        title="Import MT"
                        target={sliderValues.minImportMt}
                        actual={sliderValues.maxImportMt}
                        gainLoss={0}
                        initialValue={sliderValues.importMt}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, importMt: val }))}
                    />

                    <EditableMetric
                        title="LDO KL"
                        target={sliderValues.minLdoKl}
                        actual={sliderValues.maxLdoKl}
                        gainLoss={0}
                        initialValue={sliderValues.ldoKl}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, ldoKl: val }))}
                    />

                    <EditableMetric
                        title="FO KL"
                        target={sliderValues.minFoKl}
                        actual={sliderValues.maxFoKl}
                        gainLoss={0}
                        initialValue={sliderValues.foKl}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, foKl: val }))}
                    />

                    <EditableMetric
                        title="Other Charges/Adjustment Rs. Cr."
                        target={sliderValues.minOther}
                        actual={sliderValues.maxOther}
                        gainLoss={0}
                        initialValue={sliderValues.other}
                        onValueChange={(val: number) => setSliderValues(prev => ({ ...prev, other: val }))}
                    />

                    <Text style={styles.sectionDividerTitle}>Heat Content MKCal</Text>

                    <View style={styles.infoBoxFullTextRow}>
                        <Text style={styles.infoBoxTitle}>LDO Heat Content MKCal</Text>
                        <Text style={styles.infoBoxValueDark}>{sliderValues.ldoHeatContentMKcal}</Text>
                    </View>

                    <View style={styles.infoBoxFullTextRow}>
                        <Text style={styles.infoBoxTitle}>FO Heat Content MKCal</Text>
                        <Text style={styles.infoBoxValueDark}>{sliderValues.foHeatContentMKCal}</Text>
                    </View>

                    <View style={styles.infoBoxFullTextRow}>
                        <Text style={styles.infoBoxTitle}>Coal Heat Content MKCal</Text>
                        <Text style={styles.infoBoxValueDark}>{sliderValues.coalMKCal}</Text>
                    </View>

                    <View style={styles.infoBoxFullTextRow}>
                        <Text style={styles.infoBoxTitle}>Total Heat Content MKCal</Text>
                        <Text style={styles.infoBoxValueDark}>{sliderValues.TotalMKCal}</Text>
                    </View>

                    <View style={styles.infoBoxFullTextRow}>
                        <Text style={styles.infoBoxTitle}>Coal Consumption MT</Text>
                        <Text style={styles.infoBoxValueDark}>{sliderValues.coalMt}</Text>
                    </View>

                    <View style={styles.infoBoxFullTextRow}>
                        <Text style={styles.infoBoxTitle}>Gen Cost at Gen. Terminal Rs./Kwh</Text>
                        <Text style={styles.infoBoxValueDark}>{sliderValues.genCost}</Text>
                    </View>

                    <View style={styles.infoBoxFullTextRow}>
                        <Text style={styles.infoBoxTitle}>Energy Charges Rs./Kwh</Text>
                        <Text style={styles.infoBoxValueDark}>{sliderValues.energyKwh}</Text>
                    </View>
                </ScrollView>

                {/* Selection Modal — shared across Entity / Period / Tariff / Unit */}
                <Modal
                    visible={activePicker !== null}
                    transparent
                    animationType="fade"
                    onRequestClose={closePicker}
                >
                    <TouchableOpacity
                        style={styles.modalOverlay}
                        activeOpacity={1}
                        onPress={closePicker}
                    >
                        <View style={styles.modalCard} onStartShouldSetResponder={() => true}>
                            <Text style={styles.modalTitle}>
                                {activePicker ? pickerTitleMap[activePicker] : ''}
                            </Text>

                            {((activePicker === 'plant' && getPlantMutation.isPending) ||
                                (activePicker === 'unit' && getUnitMutation.isPending)) ? (
                                <Text style={styles.modalLoadingText}>Loading...</Text>
                            ) : pickerOptions.length === 0 ? (
                                <Text style={styles.modalLoadingText}>No options available</Text>
                            ) : (
                                <FlatList
                                    data={pickerOptions}
                                    keyExtractor={(item, idx) => `${item.value}-${idx}`}
                                    renderItem={({ item }) => {
                                        const isSelected =
                                            (activePicker === 'plant' && item.value === selectedItem?.value) ||
                                            (activePicker === 'unit' && item.value === selectedUnit?.value) ||
                                            (activePicker === 'tariff' && item.value === selectedTariff?.value) ||
                                            (activePicker === 'period' && item.value === selectedItemTime?.value);

                                        return (
                                            <TouchableOpacity
                                                style={styles.modalOption}
                                                onPress={() => handlePickerSelect(item)}
                                            >
                                                <Text
                                                    style={[
                                                        styles.modalOptionText,
                                                        isSelected && styles.modalOptionTextSelected,
                                                    ]}
                                                >
                                                    {item.label}
                                                </Text>
                                                {isSelected ? (
                                                    <Ionicons name="checkmark-circle" size={18} color="#0095DA" />
                                                ) : (
                                                    <Ionicons name="chevron-forward" size={16} color="#8AAFC7" />
                                                )}
                                            </TouchableOpacity>
                                        );
                                    }}
                                />
                            )}
                        </View>
                    </TouchableOpacity>
                </Modal>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#EBF5FB',
        alignItems: 'center',
        justifyContent: 'flex-start',
    },
    responsiveWrapper: {
        flex: 1,
        width: '100%',
        maxWidth: Platform.OS === 'web' || Platform.OS === 'windows' ? 600 : '100%',
        backgroundColor: '#F0F6FA',
    },
    header: {
        paddingTop: Platform.OS === 'ios' ? 50 : 40,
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
    toggleBarContainer: {
        backgroundColor: '#FFF',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomLeftRadius: 16,
        borderBottomRightRadius: 16,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    toggleTrack: {
        flexDirection: 'row',
        backgroundColor: '#F4F9FD',
        borderRadius: 12,
        padding: 4,
        borderWidth: 1,
        borderColor: '#D6EDFB',
    },
    toggleBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 10,
    },
    activeToggleBtn: {
        backgroundColor: '#FFF',
        shadowColor: '#0077B6',
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 1,
    },
    toggleText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#8AAFC7',
    },
    activeToggleText: {
        color: '#0077B6',
        fontWeight: '700',
    },
    content: {
        flex: 1,
    },
    contentInner: {
        padding: 16,
    },
    kpiCard: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    yearBadge: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    yearBadgeText: {
        color: '#FFF',
        fontSize: 11,
        fontWeight: '600',
    },
    filterSection: {
        marginBottom: 12,
    },
    filterRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    // Fixed percentage width keeps it perfectly responsive across devices
    dropdown: {
        width: '48%',
        backgroundColor: '#FFF',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#E1EBF2',
    },
    // Flex wrapper makes sure text content wraps instead of overflowing or clipping layout boundaries
    dropdownTextContainer: {
        flex: 1,
        marginRight: 6,
    },
    dropdownLabel: {
        fontSize: 11,
        color: '#7B93A4',
        fontWeight: '600',
        marginBottom: 2,
    },
    dropdownText: {
        fontSize: 13,
        color: '#1A2E3D',
        fontWeight: '700',
        flexWrap: 'wrap', // Forces clean word breaks down into two lines
    },
    infoRowGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    infoBox: {
        width: '48%',
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E1EBF2',
    },
    infoBoxFull: {
        width: '100%',
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E1EBF2',
    },
    infoBoxFullTextRow: {
        width: '100%',
        backgroundColor: '#FFF',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E1EBF2',
    },
    infoBoxTitle: {
        fontSize: 12,
        color: '#617D93',
        fontWeight: '600',
    },
    infoBoxValue: {
        fontSize: 15,
        color: '#0095DA',
        fontWeight: '800',
        marginTop: 4,
    },
    infoBoxValueDark: {
        fontSize: 14,
        color: '#1C3142',
        fontWeight: '700',
    },
    sectionDividerTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: '#005582',
        marginTop: 14,
        marginBottom: 10,
        letterSpacing: 0.3,
    },
    // Picker modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 30, 45, 0.45)',
        justifyContent: 'flex-end',
    },
    modalCard: {
        backgroundColor: '#FFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingTop: 16,
        paddingHorizontal: 16,
        paddingBottom: 24,
        maxHeight: '60%',
    },
    modalTitle: {
        fontSize: 15,
        fontWeight: '800',
        color: '#1A3A52',
        marginBottom: 10,
        paddingHorizontal: 4,
    },
    modalLoadingText: {
        textAlign: 'center',
        color: '#8AAFC7',
        paddingVertical: 24,
        fontSize: 13,
    },
    modalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F6FA',
    },
    modalOptionText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1A3A52',
    },
    modalOptionTextSelected: {
        color: '#0095DA',
        fontWeight: '800',
    },
});