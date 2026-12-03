require 'rails_helper'

RSpec.describe Seeders::LocalDemoChannelsSeeder do
  let(:account) { create(:account) }
  let(:user) { create(:user, account: account, role: :administrator) }

  describe '#perform!' do
    it 'creates local demo inboxes with one assigned and one unassigned conversation' do
      described_class.new(account: account, user: user).perform!

      messenger_inbox = account.inboxes.find_by!(name: 'Demo Messenger (local)')
      whatsapp_inbox = account.inboxes.find_by!(name: 'Demo WhatsApp (local)')

      expect(messenger_inbox.channel).to be_a(Channel::Api)
      expect(messenger_inbox.channel.webhook_url).to be_nil
      expect(messenger_inbox.conversations.first.assignee).to eq(user)
      expect(whatsapp_inbox.conversations.first.assignee).to be_nil
      expect(messenger_inbox.conversations.first.messages.incoming.count).to eq(1)
      expect(whatsapp_inbox.conversations.first.messages.incoming.count).to eq(1)
    end

    it 'does not duplicate demo records when run more than once' do
      2.times { described_class.new(account: account, user: user).perform! }

      expect(account.inboxes.where(name: ['Demo Messenger (local)', 'Demo WhatsApp (local)']).count).to eq(2)
      expect(account.conversations.count).to eq(2)
      expect(account.contacts.count).to eq(2)
    end
  end
end
