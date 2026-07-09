/**
 * @param {String} url
 * @param {object} option
 * @param {function} getToken
 */
export async function authenicatedFetch(url,option={},getToken){
    try {
        let token = await getToken();
        if (!token){
            throw new Error("Token not found")
        }

        const header={
            ...option.headers,
            'Content-Type':'application/json',
            'Authorization':`Bearer ${token}`
        }
        
        const response =await fetch(url,{...option,headers:header})
        if (!response.ok){
            throw new Error("API called failed")
        }
        return await response.json()
    } catch (error) {
        console.log("API called failed")
        throw error
    }
}