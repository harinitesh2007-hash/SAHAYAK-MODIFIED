import json
import os
import random

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "data", "voice_field_dataset.json")
OUTPUT_PATH = os.path.join(BASE_DIR, "data", "voice_field_dataset_expanded.json")

# Keep generated output reproducible
random.seed(42)

with open(DATA_PATH, "r", encoding="utf-8") as f:
    original_data = json.load(f)

    examples = []

def add(text, field, value, data_type="text", language="en"):
    examples.append({
        "text": text,
        "field": field,
        "value": str(value),
        "type": data_type,
        "language": language
    })


    # ============================================================
    # FULL NAME
    # ============================================================

    names = [
        "Rahul Sharma",
        "Rohan Kumar",
        "Priya Reddy",
        "Arjun Rao",
        "Ananya Singh",
        "Kiran Kumar",
        "Suresh Gowda",
        "Meena Devi",
        "Vijay Kumar",
        "Sneha Shetty",
        "Amit Patel",
        "Kavya Nair",
        "Manoj Verma",
        "Deepa Hegde",
        "Abhishek",
        "Mohammed Imran",
        "Pooja Sharma",
        "Naveen Raj",
        "Akash",
        "Lakshmi"
    ]

    name_templates = [
        "My name is {}",
        "I am {}",
        "The applicant's name is {}",
        "Please enter my name as {}",
        "Name is {}",
        "It is {}",
        "You can put {} as my name",
        "My full name is {}"
    ]

    for name in names:
        for template in name_templates:
            add(template.format(name), "full_name", name)


            # ============================================================
            # PHONE NUMBERS
            # ============================================================

            phone_numbers = [
                "9876543210",
                "9123456780",
                "9988776655",
                "8765432109",
                "7894561230",
                "9090909090",
                "8080808080",
                "9441234567",
                "7012345678",
                "6361234567"
            ]

            digit_words = {
                "0": "zero",
                "1": "one",
                "2": "two",
                "3": "three",
                "4": "four",
                "5": "five",
                "6": "six",
                "7": "seven",
                "8": "eight",
                "9": "nine"
            }

            for phone in phone_numbers:
                spoken = " ".join(digit_words[d] for d in phone)

                add(f"My phone number is {phone}", "phone", phone, "number")
                add(f"My mobile number is {phone}", "phone", phone, "number")
                add(f"My phone number is {spoken}", "phone", phone, "number")
                add(f"Contact me at {spoken}", "phone", phone, "number")
                add(f"Mobile {phone}", "phone", phone, "number")


                # ============================================================
                # ANNUAL INCOME - INDIAN NUMBER SYSTEM
                # ============================================================

                income_examples = [
                    ("My annual income is 25000", "25000"),
                    ("I earn twenty five thousand per year", "25000"),
                    ("My yearly income is fifty thousand", "50000"),
                    ("My annual income is 75000 rupees", "75000"),
                    ("I earn one lakh annually", "100000"),
                    ("My income is one lakh twenty thousand", "120000"),
                    ("My yearly income is one lakh fifty thousand rupees", "150000"),
                    ("My annual income is two lakh", "200000"),
                    ("I earn two lakh forty five thousand per year", "245000"),
                    ("My yearly salary is three lakh rupees", "300000"),
                    ("My income is four lakh annually", "400000"),
                    ("I make five lakh per year", "500000"),
                    ("My annual income is six lakh fifty thousand", "650000"),
                    ("I earn seven lakh rupees a year", "700000"),
                    ("My family income is eight lakh annually", "800000"),
                    ("Our yearly income is ten lakh", "1000000"),
                    ("My annual income is twelve lakh rupees", "1200000"),
                    ("We earn fifteen lakh per year", "1500000"),
                    ("Our annual income is twenty lakh", "2000000"),
                    ("My income is one crore annually", "10000000")
                ]

                for text, value in income_examples:
                    add(text, "annual_income", value, "number")


                    # Additional income variations
                    income_variations = [
                        ("I make {} rupees annually", "annual_income"),
                        ("My yearly earnings are {}", "annual_income"),
                        ("The total annual income is {}", "annual_income"),
                        ("My family earns {} per year", "annual_income"),
                        ("Income per annum is {}", "annual_income")
                    ]

                    income_values = [
                        ("25000", "25,000"),
                        ("50000", "50,000"),
                        ("100000", "1 lakh"),
                        ("150000", "1 lakh 50 thousand"),
                        ("200000", "2 lakh"),
                        ("300000", "3 lakh"),
                        ("500000", "5 lakh"),
                        ("800000", "8 lakh"),
                        ("1000000", "10 lakh"),
                        ("1500000", "15 lakh"),
                    ]

                    for value, spoken in income_values:
                        for template, field in income_variations:
                            add(template.format(spoken), field, value, "number")


                            # ============================================================
                            # PIN CODES
                            # ============================================================

                            pin_codes = [
                                "560001",
                                "560034",
                                "560078",
                                "560100",
                                "560064",
                                "560068",
                                "570001",
                                "500001",
                                "600001",
                                "110001"
                            ]

                            for pin in pin_codes:
                                spoken = " ".join(digit_words[d] for d in pin)

                                add(f"My PIN code is {pin}", "pin_code", pin, "number")
                                add(f"The postal code is {pin}", "pin_code", pin, "number")
                                add(f"My PIN number is {spoken}", "pin_code", pin, "number")
                                add(f"Postal code {spoken}", "pin_code", pin, "number")


                                # ============================================================
                                # DATE OF BIRTH
                                # ============================================================

                                dob_examples = [
                                    ("I was born on 15 August 2005", "2005-08-15"),
                                    ("My date of birth is 10 January 2004", "2004-01-10"),
                                    ("DOB is 21 June 2003", "2003-06-21"),
                                    ("I was born on 5 March 2002", "2002-03-05"),
                                    ("My birth date is 12 December 2001", "2001-12-12"),
                                    ("Date of birth 25 May 2005", "2005-05-25"),
                                    ("My DOB is 1 February 2006", "2006-02-01"),
                                    ("I was born on 30 November 2004", "2004-11-30"),
                                    ("My birthday is 17 July 2003", "2003-07-17"),
                                    ("My date of birth is 9 September 2005", "2005-09-09")
                                ]

                                for text, value in dob_examples:
                                    add(text, "date_of_birth", value, "date")


                                    # ============================================================
                                    # OCCUPATION
                                    # ============================================================

                                    occupations = [
                                        "Farmer",
                                        "Software Engineer",
                                        "Student",
                                        "Teacher",
                                        "Daily Wage Worker",
                                        "Shopkeeper",
                                        "Driver",
                                        "Electrician",
                                        "Tailor",
                                        "Construction Worker",
                                        "Business Owner",
                                        "Housewife",
                                        "Unemployed",
                                        "Doctor",
                                        "Mechanic"
                                    ]

                                    occupation_templates = [
                                        "My occupation is {}",
                                        "I work as a {}",
                                        "My job is {}",
                                        "I am employed as a {}",
                                        "Profession {}"
                                    ]

                                    for occupation in occupations:
                                        for template in occupation_templates:
                                            add(template.format(occupation), "occupation", occupation)


                                            # ============================================================
                                            # FAMILY MEMBERS
                                            # ============================================================

                                            family_templates = [
                                                "There are {} members in my family",
                                                "My family has {} people",
                                                "We are {} people at home",
                                                "Total family members are {}",
                                                "Family size is {}"
                                            ]

                                            for count in range(1, 11):
                                                for template in family_templates:
                                                    add(template.format(count), "family_members", count, "number")


                                                    # ============================================================
                                                    # FATHER AND MOTHER NAMES
                                                    # ============================================================

                                                    parent_names = [
                                                        "Suresh Kumar",
                                                        "Ramesh Rao",
                                                        "Mahesh Sharma",
                                                        "Rajesh Gowda",
                                                        "Anand Kumar",
                                                        "Lakshmi Devi",
                                                        "Geetha",
                                                        "Savitha",
                                                        "Radha",
                                                        "Sunita Sharma"
                                                    ]

                                                    for name in parent_names:
                                                        add(f"My father's name is {name}", "father_name", name)
                                                        add(f"My father is called {name}", "father_name", name)
                                                        add(f"Father name {name}", "father_name", name)

                                                        add(f"My mother's name is {name}", "mother_name", name)
                                                        add(f"My mother is called {name}", "mother_name", name)
                                                        add(f"Mother name {name}", "mother_name", name)


                                                        # ============================================================
                                                        # ADDRESS
                                                        # ============================================================

                                                        addresses = [
                                                            "Bengaluru Karnataka",
                                                            "Mysuru Karnataka",
                                                            "Mangaluru Karnataka",
                                                            "Hubballi Karnataka",
                                                            "Chennai Tamil Nadu",
                                                            "Hyderabad Telangana",
                                                            "Mumbai Maharashtra",
                                                            "Pune Maharashtra",
                                                            "Delhi",
                                                            "Kochi Kerala"
                                                        ]

                                                        address_templates = [
                                                            "I live in {}",
                                                            "My address is {}",
                                                            "I am from {}",
                                                            "My current location is {}",
                                                            "Address {}"
                                                        ]

                                                        for address in addresses:
                                                            for template in address_templates:
                                                                add(template.format(address), "address", address)


                                                                # ============================================================
                                                                # HINDI EXAMPLES
                                                                # ============================================================

                                                                hindi_examples = [
                                                                    ("Mera naam Rahul Sharma hai", "full_name", "Rahul Sharma", "text"),
                                                                    ("Mera naam Priya hai", "full_name", "Priya", "text"),
                                                                    ("Mera mobile number 9876543210 hai", "phone", "9876543210", "number"),
                                                                    ("Mera phone number nau aath saat chhe paanch chaar teen do ek zero hai",
                                                                    "phone", "9876543210", "number"),
                                                                    ("Meri saalana aay do lakh hai", "annual_income", "200000", "number"),
                                                                    ("Meri yearly income teen lakh rupaye hai", "annual_income", "300000", "number"),
                                                                    ("Meri aay paanch lakh hai", "annual_income", "500000", "number"),
                                                                    ("Mera pin code 560001 hai", "pin_code", "560001", "number"),
                                                                    ("Meri janam tareekh 15 August 2005 hai", "date_of_birth", "2005-08-15", "date"),
                                                                    ("Main kisaan hoon", "occupation", "Farmer", "text"),
                                                                    ("Mere parivaar mein chaar log hain", "family_members", "4", "number"),
                                                                    ("Mere pita ka naam Suresh Kumar hai", "father_name", "Suresh Kumar", "text"),
                                                                    ("Meri mata ka naam Lakshmi hai", "mother_name", "Lakshmi", "text"),
                                                                    ("Main Bengaluru Karnataka mein rehta hoon", "address", "Bengaluru Karnataka", "text")
                                                                ]

                                                                for text, field, value, data_type in hindi_examples:
                                                                    add(text, field, value, data_type, "hi")


                                                                    # ============================================================
                                                                    # KANNADA EXAMPLES
                                                                    # ============================================================

                                                                    kannada_examples = [
                                                                        ("Nanna hesaru Rahul Sharma", "full_name", "Rahul Sharma", "text"),
                                                                        ("Nanna hesaru Priya", "full_name", "Priya", "text"),
                                                                        ("Nanna phone number 9876543210", "phone", "9876543210", "number"),
                                                                        ("Nanna varshika aadaaya eradu laksha", "annual_income", "200000", "number"),
                                                                        ("Nanna income mooru laksha rupayi", "annual_income", "300000", "number"),
                                                                        ("Nanna pin code 560001", "pin_code", "560001", "number"),
                                                                        ("Nanna janma dina 15 August 2005", "date_of_birth", "2005-08-15", "date"),
                                                                        ("Naanu raita", "occupation", "Farmer", "text"),
                                                                        ("Nanna kutumbadalli naalku janariddare", "family_members", "4", "number"),
                                                                        ("Nanna tande hesaru Suresh Kumar", "father_name", "Suresh Kumar", "text"),
                                                                        ("Nanna tayi hesaru Lakshmi", "mother_name", "Lakshmi", "text"),
                                                                        ("Naanu Bengaluru Karnataka dalli vaasisuttene", "address", "Bengaluru Karnataka", "text")
                                                                    ]

                                                                    for text, field, value, data_type in kannada_examples:
                                                                        add(text, field, value, data_type, "kn")


                                                                        # ============================================================
                                                                        # HINGLISH / KANGLISH EXAMPLES
                                                                        # ============================================================

                                                                        mixed_examples = [
                                                                            ("Mera annual income two lakh rupees hai", "annual_income", "200000", "number", "hinglish"),
                                                                            ("Mera phone number nine eight seven six five four three two one zero hai", "phone", "9876543210", "number", "hinglish"),
                                                                            ("My naam Rahul Sharma hai", "full_name", "Rahul Sharma", "text", "hinglish"),
                                                                            ("Nanna annual income three lakh rupees", "annual_income", "300000", "number", "kanglish"),
                                                                            ("Nanna mobile number 9876543210", "phone", "9876543210", "number", "kanglish"),
                                                                            ("Nanna hesaru Rahul Sharma and phone number 9876543210", "full_name", "Rahul Sharma", "text", "kanglish"),
                                                                            ("Mera PIN code five six zero zero zero one hai", "pin_code", "560001", "number", "hinglish"),
                                                                            ("Naanu farmer, occupation farmer", "occupation", "Farmer", "text", "kanglish"),
                                                                            ("Mere family mein four members hain", "family_members", "4", "number", "hinglish"),
                                                                            ("Nanna DOB 15 August 2005", "date_of_birth", "2005-08-15", "date", "kanglish")
                                                                        ]

                                                                        for text, field, value, data_type, language in mixed_examples:
                                                                            add(text, field, value, data_type, language)


                                                                            # ============================================================
                                                                            # COMBINE, DEDUPLICATE AND SAVE
                                                                            # ============================================================

                                                                            combined = original_data + examples

                                                                            # Deduplicate based on text, field and normalized value
                                                                            seen = set()
                                                                            unique_data = []

                                                                            for item in combined:
                                                                                key = (
                                                                                    item["text"].strip().lower(),
                                                                                    item["field"],
                                                                                    str(item["value"]).strip()
                                                                                )

                                                                                if key not in seen:
                                                                                    seen.add(key)
                                                                                    unique_data.append(item)

                                                                                    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
                                                                                        json.dump(unique_data, f, ensure_ascii=False, indent=2)

                                                                                        # Dataset statistics
                                                                                        field_counts = {}
                                                                                        language_counts = {}

                                                                                        for item in unique_data:
                                                                                            field_counts[item["field"]] = field_counts.get(item["field"], 0) + 1
                                                                                            language = item.get("language", "en")
                                                                                            language_counts[language] = language_counts.get(language, 0) + 1

                                                                                            print("=" * 50)
                                                                                            print("SAHAYAK VOICE DATASET EXPANSION COMPLETE")
                                                                                            print("=" * 50)
                                                                                            print("Original examples:", len(original_data))
                                                                                            print("New generated examples:", len(examples))
                                                                                            print("Unique examples:", len(unique_data))
                                                                                            print("\nExamples by field:")

                                                                                            for field, count in sorted(field_counts.items()):
                                                                                                print(f"{field:20} {count}")

                                                                                                print("\nExamples by language:")

                                                                                                for language, count in sorted(language_counts.items()):
                                                                                                    print(f"{language:20} {count}")

                                                                                                    print("\nSaved to:", OUTPUT_PATH)
