import json
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")

SOURCE = os.path.join(DATA_DIR, "voice_field_dataset.json")
OUTPUT = os.path.join(DATA_DIR, "voice_field_dataset_expanded.json")


def add_sample(samples, text, field, value, language="en", kind="text"):
    samples.append({
        "text": text,
        "field": field,
        "value": str(value),
        "type": kind,
        "language": language
    })


def main():
    print("SAHAYAK Voice Dataset Expansion Starting...")

    if not os.path.exists(SOURCE):
        print("ERROR: Source dataset not found:", SOURCE)
        return

    with open(SOURCE, "r", encoding="utf-8") as file:
        original = json.load(file)

    generated = []

    # ---------------- NAMES ----------------
    names = [
        "Rahul Sharma", "Rohan Kumar", "Priya Reddy", "Arjun Rao",
        "Ananya Singh", "Kiran Kumar", "Suresh Gowda", "Meena Devi",
        "Vijay Kumar", "Sneha Shetty", "Amit Patel", "Kavya Nair",
        "Manoj Verma", "Deepa Hegde", "Abhishek", "Mohammed Imran"
    ]

    name_phrases = [
        "My name is {}",
        "I am {}",
        "My full name is {}",
        "Please enter my name as {}",
        "Name: {}"
    ]

    for name in names:
        for phrase in name_phrases:
            add_sample(generated, phrase.format(name), "full_name", name)

    # ---------------- PHONE NUMBERS ----------------
    phones = [
        "9876543210", "9123456780", "9988776655",
        "8765432109", "7894561230", "9090909090",
        "8080808080", "9441234567", "7012345678"
    ]

    digit_words = {
        "0": "zero", "1": "one", "2": "two", "3": "three",
        "4": "four", "5": "five", "6": "six", "7": "seven",
        "8": "eight", "9": "nine"
    }

    for phone in phones:
        spoken = " ".join(digit_words[digit] for digit in phone)
        add_sample(generated, phone, "phone", phone, kind="number")
        add_sample(generated, "My phone number is " + phone, "phone", phone)
        add_sample(generated, "My number is " + spoken, "phone", phone)
        add_sample(generated, "Phone " + spoken, "phone", phone)

    # ---------------- ANNUAL INCOME ----------------
    incomes = [
        150000, 180000, 240000, 300000, 450000,
        600000, 750000, 900000, 1200000, 2500000
    ]

    income_phrases = [
        "My annual income is {} rupees",
        "I earn {} per year",
        "Yearly income {}",
        "My family income is {} annually"
    ]

    for income in incomes:
        lakh = income / 100000
        if lakh.is_integer():
            amount = f"{int(lakh)} lakh"
        else:
            amount = f"{lakh:g} lakh"

        for phrase in income_phrases:
            add_sample(generated, phrase.format(amount), "annual_income", income, kind="number")

        add_sample(generated, "My income is rupees " + str(income), "annual_income", income, kind="number")

    # ---------------- PIN CODES ----------------
    pins = [
        "560001", "560034", "560078", "560100",
        "570001", "571101", "600001", "110001",
        "400001", "500001"
    ]

    for pin in pins:
        spoken = " ".join(digit_words[digit] for digit in pin)
        add_sample(generated, pin, "pin_code", pin, kind="number")
        add_sample(generated, "My PIN code is " + pin, "pin_code", pin)
        add_sample(generated, "PIN " + spoken, "pin_code", pin)

    # ---------------- DATE OF BIRTH ----------------
    dates = [
        ("15/08/2002", "15 August 2002"),
        ("22/04/2004", "22 April 2004"),
        ("01/01/2000", "1 January 2000"),
        ("10/12/1999", "10 December 1999"),
        ("05/06/2003", "5 June 2003"),
        ("18/09/2001", "18 September 2001")
    ]

    for date_value, spoken in dates:
        add_sample(generated, date_value, "date_of_birth", date_value)
        add_sample(generated, "My date of birth is " + spoken, "date_of_birth", date_value)
        add_sample(generated, "I was born on " + spoken, "date_of_birth", date_value)

    # ---------------- OCCUPATIONS ----------------
    occupations = [
        "farmer", "student", "daily wage worker", "shopkeeper",
        "driver", "teacher", "tailor", "construction worker",
        "electrician", "plumber", "housewife", "unemployed",
        "small business owner", "software engineer", "mechanic"
    ]

    for occupation in occupations:
        add_sample(generated, occupation, "occupation", occupation)
        add_sample(generated, "My occupation is " + occupation, "occupation", occupation)
        add_sample(generated, "I work as a " + occupation, "occupation", occupation)

    # ---------------- FAMILY MEMBERS ----------------
    for count in range(1, 11):
        add_sample(generated, str(count), "family_members", count, kind="number")
        add_sample(generated, "There are " + str(count) + " members in my family", "family_members", count)
        add_sample(generated, "My family has " + str(count) + " people", "family_members", count)

    # ---------------- PARENT NAMES ----------------
    parent_names = ["Ramesh Kumar", "Suresh Gowda", "Mahesh Sharma", "Lakshmi Devi", "Sunitha Rao"]

    for name in parent_names:
        add_sample(generated, "My father's name is " + name, "father_name", name)
        add_sample(generated, "My mother's name is " + name, "mother_name", name)

    # ---------------- ADDRESSES ----------------
    addresses = [
        "12 MG Road Bangalore",
        "45 Jayanagar Bengaluru",
        "78 Indiranagar Bengaluru",
        "21 Mysore Road Bengaluru",
        "9 Malleshwaram Bengaluru"
    ]

    for address in addresses:
        add_sample(generated, address, "address", address)
        add_sample(generated, "My address is " + address, "address", address)
        add_sample(generated, "I live at " + address, "address", address)

    # ---------------- HINDI ----------------
    hindi_samples = [
        ("मेरा नाम राहुल शर्मा है", "full_name", "Rahul Sharma"),
        ("मेरा फोन नंबर 9876543210 है", "phone", "9876543210"),
        ("मेरी सालाना आय दो लाख रुपये है", "annual_income", "200000"),
        ("मेरा पिन कोड 560034 है", "pin_code", "560034"),
        ("मेरी जन्म तारीख 15 अगस्त 2002 है", "date_of_birth", "15/08/2002"),
        ("मैं किसान हूँ", "occupation", "farmer"),
        ("मेरे परिवार में चार सदस्य हैं", "family_members", "4"),
        ("मेरे पिता का नाम रमेश कुमार है", "father_name", "Ramesh Kumar"),
        ("मेरी माता का नाम सुनीता राव है", "mother_name", "Sunitha Rao"),
        ("मैं बेंगलुरु में रहता हूँ", "address", "Bengaluru"),
        ("मेरा नाम प्रिया रेड्डी है", "full_name", "Priya Reddy"),
        ("मेरी आय तीन लाख रुपये है", "annual_income", "300000"),
        ("मैं विद्यार्थी हूँ", "occupation", "student")
    ]

    for text, field, value in hindi_samples:
        add_sample(generated, text, field, value, language="hi")

    # ---------------- KANNADA (ROMANIZED) ----------------
    kannada_samples = [
        ("Nanna hesaru Rahul Sharma", "full_name", "Rahul Sharma"),
        ("Nanna phone number 9876543210", "phone", "9876543210"),
        ("Nanna varshika aadaaya eradu laksha", "annual_income", "200000"),
        ("Nanna pin code 560034", "pin_code", "560034"),
        ("Nanna huttida dina 15 August 2002", "date_of_birth", "15/08/2002"),
        ("Naanu raita", "occupation", "farmer"),
        ("Namma kutumbadalli naalku jana idare", "family_members", "4"),
        ("Nanna appa hesaru Ramesh Kumar", "father_name", "Ramesh Kumar"),
        ("Nanna amma hesaru Sunitha Rao", "mother_name", "Sunitha Rao"),
        ("Nanna mane Bengaluru", "address", "Bengaluru"),
        ("Nanna hesaru Priya Reddy", "full_name", "Priya Reddy"),
        ("Nanna aadaaya mooru laksha", "annual_income", "300000")
    ]

    for text, field, value in kannada_samples:
        add_sample(generated, text, field, value, language="kn-Latn")

    # ---------------- MIXED LANGUAGE ----------------
    mixed_samples = [
        ("My hesaru Rahul Sharma", "full_name", "Rahul Sharma"),
        ("Nanna phone number is 9876543210", "phone", "9876543210"),
        ("Annual income eradu lakh rupees", "annual_income", "200000"),
        ("Nanna pin code 560034", "pin_code", "560034"),
        ("DOB 15 August 2002", "date_of_birth", "15/08/2002"),
        ("I am a raita", "occupation", "farmer"),
        ("Namma family alli four members", "family_members", "4"),
        ("Appa name Ramesh Kumar", "father_name", "Ramesh Kumar"),
        ("Amma name Sunitha Rao", "mother_name", "Sunitha Rao")
    ]

    for text, field, value in mixed_samples:
        add_sample(generated, text, field, value, language="mixed")

    # ---------------- COMBINE + DEDUPLICATE ----------------
    combined = original + generated

    seen = set()
    unique = []

    for item in combined:
        key = (
            item["text"].strip().lower(),
            item["field"],
            str(item["value"]).strip().lower()
        )
        if key not in seen:
            seen.add(key)
            unique.append(item)

    # ---------------- SAVE DATASET ----------------
    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)

    with open(OUTPUT, "w", encoding="utf-8") as file:
        json.dump(unique, file, ensure_ascii=False, indent=2)

    # ---------------- STATISTICS ----------------
    print("Original samples:", len(original))
    print("Generated samples:", len(generated))
    print("Unique samples:", len(unique))
    print("Saved to:", OUTPUT)


if __name__ == "__main__":
    main()