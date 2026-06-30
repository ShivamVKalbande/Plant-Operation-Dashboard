import React, { useEffect, useState } from 'react';
import {
    View,
    Image,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    useWindowDimensions,
    FlatList,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator } from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { getCard } from './api/card';

export default function DashboardScreen() {
    const router = useRouter();
    const { width, height } = useWindowDimensions();
    const isTV = Platform.isTV;
    const isTablet = Math.min(width, height) >= 600;

    const logoSize = isTV
        ? 150
        : isTablet
            ? 100
            : 50;



    const numColumns =
        width >= 1400 ? 5 :
            width >= 1000 ? 4 :
                width >= 768 ? 3 :
                    2;

    const isMobile = width < 768;
    const [cardData, setCardData] = useState({
        budget: '',
        consumable: '',
        available: '',
        working: '',
        vacancy: '',
        totalGeneration: '',
        totalGainLoss: '',
    });

    const getCardMutation = useMutation({
        mutationFn: getCard,
        onSuccess: (data) => {
            if (data) {
                setCardData({
                    budget: data.budget,
                    consumable: data.Consumable,
                    available: data.Available,
                    working: data.Working,
                    vacancy: data.Vacancy,
                    totalGeneration: data.totalGeneration,
                    totalGainLoss: data.totalGainLoss,
                });
            }
        },
    });

    useEffect(() => {
        getCardMutation.mutate();
    }, []);

    const handleDepartmentClick = (link: string) => {
        router.push(link as any);
    };
    const formatNumber = (value: string | number) => {
        const num = Number(value);

        if (num >= 10000000) {
            return `${(num / 10000000).toFixed(1)}Cr`;
        }

        if (num >= 100000) {
            return `${(num / 100000).toFixed(1)}L`;
        }

        return num.toLocaleString('en-IN');
    };

    const departments = [
        {
            id: 'operations',
            title: 'OPERATIONS',
            icon: 'settings-outline',
            link: '/Operation',
        },
        {
            id: 'material',
            title: 'MATERIAL',
            icon: 'cube-outline',
            link: '/material',
        },
        {
            id: 'finance',
            title: 'FINANCE',
            icon: 'cash-outline',
            link: '/finance',
        },
        {
            id: 'projects',
            title: 'PROJECTS',
            icon: 'construct-outline',
            link: '/projects',
        },
        {
            id: 'fuel',
            title: 'FUEL / COAL',
            icon: 'flame-outline',
            link: '/fuelcoal',
        },
        {
            id: 'bunker',
            title: 'BUNKER COAL',
            icon: 'cart-outline',
            link: '/bunker',
        },
        {
            id: 'hr',
            title: 'HR DEPT',
            icon: 'people-outline',
            link: '/hr',
        },
    ];

    return (
        <View style={styles.container}>
            {/* Header */}

            <LinearGradient
                colors={['#0095da', '#0095da']}
                style={styles.header}
            >
                <View>
                    <View style={styles.logoContainer}>
                        <View
                            style={[
                                styles.logoPlaceholder,
                                {
                                    width: logoSize,
                                    height: logoSize,
                                    borderRadius: logoSize / 2,
                                },
                            ]}
                        >
                            <Image
                                source={require('../assets/images/logoM.png')}
                                style={{
                                    width: logoSize,
                                    height: logoSize,
                                    resizeMode: 'contain',
                                }}
                            />
                        </View>
                    </View>
                </View>
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 20,
                    }}
                >
                    <TouchableOpacity>
                        <Ionicons
                            name="person-circle-outline"
                            size={34}
                            color="#FFF"
                        />
                    </TouchableOpacity>
                    <TouchableOpacity>
                        <Ionicons
                            name="log-out-outline"
                            size={34}
                            color="#FFF"
                        />
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            {/* Content */}

            <ScrollView style={styles.content}>
                {/* KPI Summary Card */}

                {/* <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 10 }}
                > */}
                <View style={styles.kpiCard}>
                    {getCardMutation.isPending ? (
                        <ActivityIndicator
                            size="large"
                            color="#0095da"
                            style={{ marginVertical: 40 }}
                        />
                    ) : (
                        <>
                            <Text style={styles.year}>FY 2025-26</Text>

                            <View style={styles.progressRow}>
                                <View style={styles.progressItem}>
                                    <View
                                        style={[
                                            styles.circle,
                                            { borderColor: '#00AEEF' },
                                        ]}
                                    >
                                        <Text style={styles.circleText}>
                                            {cardData.totalGeneration || '0'}
                                        </Text>
                                    </View>
                                    <Text style={styles.progressLabel}>
                                        Target
                                    </Text>
                                </View>

                                <View style={styles.progressItem}>
                                    <View
                                        style={[
                                            styles.circle,
                                            { borderColor: '#28A745' },
                                        ]}
                                    >
                                        <Text style={styles.circleText}>
                                            {cardData.totalGainLoss || '0'}
                                        </Text>
                                    </View>
                                    <Text style={styles.progressLabel}>
                                        Gain/Loss
                                    </Text>
                                </View>

                                <View style={styles.progressItem}>
                                    <View
                                        style={[
                                            styles.circle,
                                            { borderColor: '#F4B400' },
                                        ]}
                                    >
                                        <Text style={styles.circleText}>
                                            {formatNumber(cardData.available || '0')}
                                        </Text>
                                    </View>
                                    <Text style={styles.progressLabel}>
                                        Budget
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.separator} />

                            <View style={styles.infoRow}>
                                <Text style={styles.label}>
                                    Mahagenco Target
                                </Text>
                                <Text style={styles.value}>
                                    {cardData.totalGeneration}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <Text style={styles.label}>
                                    Current Generation
                                </Text>
                                <Text style={styles.value}>
                                    {cardData.totalGeneration}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <Text style={styles.label}>
                                    Gain / Loss
                                </Text>
                                <Text
                                    style={[
                                        styles.value,
                                        { color: '#E53935' },
                                    ]}
                                >
                                    {cardData.totalGainLoss}
                                </Text>
                            </View>

                            <View style={styles.separator} />

                            <Text style={styles.subHeading}>
                                Budget Information
                            </Text>

                            <View style={styles.infoRow}>
                                <Text style={styles.label}>Available</Text>
                                <Text
                                    // numberOfLines={2}
                                    // adjustsFontSizeToFit
                                    // minimumFontScale={0.5}
                                    // style={styles.circleText}
                                    style={styles.value}
                                >
                                    ₹ {formatNumber(cardData.available)}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <Text style={styles.label}>Allocated</Text>
                                <Text style={styles.value}>
                                    ₹ {formatNumber(cardData.budget)}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <Text style={styles.label}>Consumed</Text>
                                <Text style={styles.value}>
                                    ₹ {formatNumber(cardData.consumable)}
                                </Text>
                            </View>

                            <View style={styles.separator} />

                            <Text style={styles.subHeading}>
                                Human Resources
                            </Text>

                            <View style={styles.infoRow}>
                                <Text style={styles.label}>
                                    Working Staff
                                </Text>
                                <Text style={styles.value}>
                                    {cardData.working}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <Text style={styles.label}>
                                    Vacancies
                                </Text>
                                <Text
                                    style={[
                                        styles.value,
                                        { color: '#FF9800' },
                                    ]}
                                >
                                    {cardData.vacancy}
                                </Text>
                            </View>
                        </>
                    )}
                </View>
                {/* </ScrollView> */}

                {/* Departments */}

                <Text
                    style={[
                        styles.sectionTitle,
                        {
                            fontSize: isMobile ? 22 : 30,
                        },
                    ]}
                >
                    Departments
                </Text>

                <FlatList
                    data={departments}
                    key={numColumns}
                    numColumns={numColumns}
                    scrollEnabled={false}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            activeOpacity={0.8}
                            style={styles.departmentCard}
                            onPress={() =>
                                handleDepartmentClick(item.link)
                            }
                        >
                            <View style={styles.iconContainer}>
                                <Ionicons
                                    name={item.icon as any}
                                    size={38}
                                    color="#1976D2"
                                />
                            </View>

                            <Text style={styles.departmentTitle}>
                                {item.title}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F4F8FB',
    },

    header: {
        paddingTop: 10,
        paddingBottom: 60,
        paddingHorizontal: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },

    company: {
        fontSize: 30,
        fontWeight: '700',
        color: '#FFF',
    },

    subtitle: {
        color: '#F5F5F5',
        marginTop: 5,
    },

    content: {
        flex: 1,
        backgroundColor: '#FFF',
        marginTop: -40,
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        padding: 20,
    },

    kpiCard: {
        width: '100%',
        maxWidth: 500,
        alignSelf: 'center',
        backgroundColor: '#FFF',
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,

        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 5,
    },
    progressRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginVertical: 15,
        flexWrap: 'wrap',
    },

    progressItem: {
        alignItems: 'center',
    },

    circle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        borderWidth: 6,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFF',
    },

    circleText: {
        fontSize: 11,
        fontWeight: '700',
        textAlign: 'center',
        flexShrink: 1,
    },

    progressLabel: {
        marginTop: 5,
        fontSize: 12,
    },

    year: {
        fontSize: 22,
        fontWeight: '600',
    },

    cardLabel: {
        marginTop: 10,
        color: '#666',
    },

    cardValue: {
        marginTop: 10,
        fontSize: 26,
        fontWeight: '700',
    },

    separator: {
        height: 1,
        backgroundColor: '#E5E7EB',
        marginVertical: 15,
    },

    gainLoss: {
        fontSize: 24,
        fontWeight: '700',
    },

    sectionTitle: {
        fontSize: 30,
        fontWeight: '700',
        marginVertical: 20,
    },

    departmentCard: {
        flex: 1,
        minHeight: 160,
        margin: 8,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',

        justifyContent: 'center',
        alignItems: 'center',

        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
    },

    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 35,
        backgroundColor: '#EAF4FD',

        justifyContent: 'center',
        alignItems: 'center',
    },

    departmentTitle: {
        marginTop: 15,
        fontWeight: '600',
        textAlign: 'center',
        color: '#1F2937',
    },


    logoContainer: {
        alignItems: 'center',
    },

    logoPlaceholder: {
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },

    logoText: {
        color: '#1565C0',
        fontWeight: '700',
    },
    subHeading: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1565C0',
        marginBottom: 10,
    },

    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },

    label: {
        fontSize: 14,
        color: '#6B7280',
        flex: 1,
    },

    value: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
    },


});