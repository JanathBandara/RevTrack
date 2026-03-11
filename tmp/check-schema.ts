
import { createClient } from "./lib/supabase/server";

async function checkSchema() {
    const supabase = await createClient();
    
    console.log("Checking workshop_settings table...");
    const { data: settings, error: settingsError } = await supabase
        .from('workshop_settings')
        .select('*')
        .limit(1);
    
    if (settingsError) {
        console.error("Error fetching workshop_settings:", settingsError);
    } else {
        console.log("workshop_settings record:", settings);
    }

    console.log("Checking profiles table...");
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .limit(1);
    
    if (profileError) {
        console.error("Error fetching profiles:", profileError);
    } else {
        console.log("profiles record:", profile);
    }
}

checkSchema();
