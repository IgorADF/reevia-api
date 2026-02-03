type Messages = {
  from: string;
  id: string;
  timestamp: string;
  text: {
    body: string;
  };
  type: string;
};

type Contacts = {
  profile: {
    name: string;
  };
  wa_id: string;
};

type ChangeValue = {
  messaging_product: string;
  metadata: {
    display_phone_number: string;
    phone_number_id: string;
  };
  contacts: Contacts[];
  messages: Messages[];
};

type Change = {
  value: ChangeValue;
  field: string;
};

type Entry = {
  id: string;
  changes: Change[];
};

export type WhatsappEntryMessageType = {
  object: string;
  entry: Entry[];
};
