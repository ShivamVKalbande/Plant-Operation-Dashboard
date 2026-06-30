const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function hrTableData(type: string, Designation:string, month:string) {
    try {
        const res = await fetch(`${API_URL}/${type}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ Designation, month}),
        });
    const data = await res.json();
    if (!res.ok) {
        // console.log(data);
        throw new Error(`Error fetching hr data: ${res.status}`);
    }
    return data;
}
catch (error) {
    console.error('Error:', error);
    return {};
}
}

export async function getAllData() {
    const res = await fetch(`${API_URL}/all_hrlist`,
        {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
    //  console.log(res);
    const data = await res.json();
    if (!res.ok) {
        // console.log(data);
        throw new Error(data?.message || "Failed to All Hr Data");
    }
    return data;
}

export async function getCardData() {
    const res = await fetch(`${API_URL}/totalvacancies`,
        {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
    //  console.log(res);
    const data = await res.json();
    if (!res.ok) {
        // console.log(data);
        throw new Error(data?.message || "Failed to Card Hr Data");
    }
    return data;
}

export async function getSeprationReason() {
    const res = await fetch(`${API_URL}/Reasonlist`,
        {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
    //  console.log(res);
    const data = await res.json();
    if (!res.ok) {
        // console.log(data);
        throw new Error(data?.message || "Failed to get sepration reason Data");
    }
    return data;
}