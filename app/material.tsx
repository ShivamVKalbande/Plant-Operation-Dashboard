import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMutation } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native'; // Added navigation hook
import { getPlant } from './api/operations';
import { getPr, getPo } from './api/material';

interface DropdownItem {
    label: string;
    value: string;
}

export default function OperationsScreen() {
    const navigation = useNavigation<any>(); // Initialized navigation hook

    // Dropdown options
    const [plant, setPlant] = useState<DropdownItem[]>([{ label: "MAHAGENCO", value: "mahagenco" }]);
    const periodOptions = [
        { label: 'Year', value: 'year' },
        { label: 'Month', value: 'month' },
        { label: 'Day', value: 'day' },
    ];

    // Selected Dropdown Trackers
    const [selectedPlant, setSelectedPlant] = useState<DropdownItem>({ label: 'MAHAGENCO', value: 'mahagenco' });
    const [selectedPeriod, setSelectedPeriod] = useState<DropdownItem>({ label: 'Year', value: 'year' });
    
    // Modal visibility trackers
    const [showPeriodDropdown, setShowPeriodDropdown] = useState(false);
    const [showPlantDropdown, setShowPlantDropdown] = useState(false);

    // --- Core API Metrics State Hooks ---
    // Purchase Order (PO) State Management
    const [poActive, setPoActive] = useState<number>(0);
    const [poRelease, setPoRelease] = useState<number>(0);
    const [poCompleted, setPoCompleted] = useState<number>(0);
    const [poCount, setPoCount] = useState<number>(0);
    const [poTotal, setPoTotal] = useState<string>("0.00");

    // Purchase Request (PR) State Management
    const [prActive, setPrActive] = useState<number>(0);
    const [prRelease, setPrRelease] = useState<number>(0);
    const [prCompleted, setPrCompleted] = useState<number>(0);
    const [prCount, setPrCount] = useState<number>(0);
    const [prTotal, setPrTotal] = useState<string>("0.00");

    // Mutation 1: Fetch Plants List on Mount
    const plantMutation = useMutation({
        mutationFn: getPlant,
        onSuccess: (data) => {
            if (!data || !Array.isArray(data)) {
                console.error("Invalid plant API response");
                return;
            }
            const plantList = data.map((item: any) => ({
                label: item.plant,
                value: item.plant.toLowerCase(),
            }));
            setPlant(plantList);
            if (plantList.length > 0) {
                setSelectedPlant(plantList[0]);
            }
        },
    });

    // Mutation 2: Fetch Purchase Order Data
    const poMutation = useMutation({
        mutationFn: () => getPo(selectedPlant?.value),
        onSuccess: (data: any) => {
            if (!data || typeof data !== "object") {
                console.error("Invalid PO API response struct");
                return;
            }
            setPoActive(Number(data.Active) || 0);
            setPoRelease(Number(data.InRelease) || 0);
            setPoCompleted(Number(data.Completed) || 0);
            setPoCount(Number(data.Count) || 0);
            setPoTotal(data.Total || "0.00");
        },
        onError: (err) => console.error("Error fetching PO structural details: ", err)
    });

    // Mutation 3: Fetch Purchase Request Data
    const prMutation = useMutation({
        mutationFn: () => getPr(selectedPlant?.value),
        onSuccess: (data: any) => {
            if (!data || typeof data !== "object") {
                console.error("Invalid PR API response struct");
                return;
            }
            setPrActive(Number(data.Active) || 0);
            setPrRelease(Number(data.InRelease) || 0);
            setPrComplete(Number(data.Completed) || 0);
            setPrCount(Number(data.Count) || 0);
            setPrTotal(data.Total || "0.00");
        },
        onError: (err) => console.error("Error fetching PR structural details: ", err)
    });

    // Initial load tracking
    useEffect(() => {
        plantMutation.mutate();
    }, []);

    // Watchers: Fire data fetch mutations whenever chosen plant or period parameter changes
    useEffect(() => {
        if (selectedPlant?.value) {
            poMutation.mutate();
            prMutation.mutate();
        }
    }, [selectedPlant, selectedPeriod]);

    // Calculate dynamic totals for the circular rings based on active payload items
    const totalPoItems = poActive + poCompleted + poRelease;
    const totalPrItems = prActive + prCompleted + prRelease;

    return (
        <View style={styles.container}>

            {/* Header section */}
            <LinearGradient colors={['#0077B6', '#0095DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
                <TouchableOpacity style={styles.iconBtn}>
                    <Ionicons name="arrow-back" size={22} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>MATERIAL OPERATIONS</Text>
                <TouchableOpacity style={styles.iconBtn}>
                    <Ionicons name="log-out-outline" size={22} color="#FFF" />
                </TouchableOpacity>
            </LinearGradient>

            <View style={styles.filterSection}>
                <View style={styles.filterRow}>

                    {/* Plant Selector Dropdown */}
                    <TouchableOpacity style={styles.dropdown} onPress={() => setShowPlantDropdown(true)}>
                        <Text style={styles.dropdownLabel}>Plant</Text>
                        <Text style={styles.dropdownText} numberOfLines={1}>{selectedPlant.label}</Text>
                        <Ionicons name="chevron-down" size={16} color="#0095DA" />

                        <Modal visible={showPlantDropdown} transparent={true} animationType="fade" onRequestClose={() => setShowPlantDropdown(false)}>
                            <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowPlantDropdown(false)}>
                                <View style={[styles.modalDropdownContainer, { left: '6%' }]}>
                                    <ScrollView>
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

                        <Modal visible={showPeriodDropdown} transparent={true} animationType="fade" onRequestClose={() => setShowPeriodDropdown(false)}>
                            <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowPeriodDropdown(false)}>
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
            </View>

            {/* Global Loader Indicator Overlay */}
            {(poMutation.isPending || prMutation.isPending) && (
                <View style={styles.loaderOverlay}>
                    <ActivityIndicator size="large" color="#0095DA" />
                </View>
            )}

            {/* Scrollable Container Content */}
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentInner}>

                {/* Card Block 1: Purchase Orders Summary Visual Metric */}
                <LinearGradient colors={['#0077B6', '#0095DA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.kpiCard}>
                    <View style={styles.leftSection}>
                        <View style={styles.yearBadge}>
                            <Text style={styles.yearBadgeText}>PO DETAILS ({selectedPeriod.label.toUpperCase()})</Text>
                        </View>
                        <Text style={styles.label}>Active</Text>
                        <Text style={styles.target}>{poActive}</Text>
                        <Text style={styles.label}>Completed</Text>
                        <Text style={styles.target}>{poCompleted}</Text>
                        <Text style={styles.label}>In Release</Text>
                        <Text style={styles.target}>{poRelease}</Text>
                    </View>

                    <View style={styles.circleWrapper}>
                        <View style={styles.circleRing}>
                            <View style={styles.circleInner}>
                                <Text style={styles.circleLabel}>Total PO{'\n'}Processed</Text>
                                <Text style={styles.circleValue}>{totalPoItems}</Text>
                            </View>
                        </View>
                        {/* Converted to a Touch Button */}
                        <TouchableOpacity 
                            style={styles.viewDetailsBtn}
                            onPress={() => navigation.navigate('materialppo')}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.viewDetailsText}>View Details</Text>
                            <Ionicons name="arrow-forward" size={12} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                </LinearGradient>

                {/* Card Block 2: Purchase Request Summary Visual Metric */}
                <LinearGradient colors={['#013A63', '#0077B6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.kpiCard}>
                    <View style={styles.leftSection}>
                        <View style={styles.yearBadge}>
                            <Text style={styles.yearBadgeText}>PR DETAILS ({selectedPeriod.label.toUpperCase()})</Text>
                        </View>
                        <Text style={styles.label}>Active</Text>
                        <Text style={styles.target}>{prActive}</Text>
                        <Text style={styles.label}>Completed</Text>
                        <Text style={styles.target}>{prCompleted}</Text>
                        <Text style={styles.label}>In Release</Text>
                        <Text style={styles.target}>{prRelease}</Text>
                    </View>

                    <View style={styles.circleWrapper}>
                        <View style={styles.circleRing}>
                            <View style={styles.circleInner}>
                                <Text style={styles.circleLabel}>Total PR{'\n'}Processed</Text>
                                <Text style={styles.circleValue}>{totalPrItems}</Text>
                            </View>
                        </View>
                        {/* Converted to a Touch Button */}
                        <TouchableOpacity 
                            style={styles.viewDetailsBtn}
                            onPress={() => navigation.navigate('materialppo')}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.viewDetailsText}>View Details</Text>
                            <Ionicons name="arrow-forward" size={12} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                </LinearGradient>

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
    loaderOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(240, 246, 250, 0.6)',
        zIndex: 999,
        justifyContent: 'center',
        alignItems: 'center'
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
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    label: {
        color: 'rgba(255,255,255,0.78)',
        fontSize: 12,
        marginBottom: 4,
    },
    target: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: '800',
        letterSpacing: -0.5,
        marginBottom: 8,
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
        marginBottom: 12,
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
    filterSection: {
        backgroundColor: '#FFF',
        borderRadius: 18,
        padding: 16,
        marginHorizontal: 18,
        marginTop: 16,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    filterRow: {
        flexDirection: 'row',
        gap: 12,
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
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.1)',
        justifyContent: 'center',
        alignItems: 'center'
    },
    modalDropdownContainer: {
        position: 'absolute',
        top: '45%',
        width: '42%',
        maxHeight: 200,
        backgroundColor: '#FFF',
        borderRadius: 12,
        paddingVertical: 8,
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 5,
        borderWidth: 1,
        borderColor: '#EBF5FB'
    },
    modalItemBtn: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    modalItemText: {
        fontSize: 14,
        color: '#1A3A52',
        fontWeight: '500'
    },
    viewDetailsBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 4,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    viewDetailsText: {
        color: '#FFF',
        fontSize: 11,
        fontWeight: '700',
    },
});