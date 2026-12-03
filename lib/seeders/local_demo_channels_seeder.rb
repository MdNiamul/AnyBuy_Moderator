class Seeders::LocalDemoChannelsSeeder
  DEMOS = [
    {
      platform: 'messenger',
      inbox_name: 'Demo Messenger (local)',
      contact_name: 'Messenger Demo Customer',
      contact_email: 'messenger-demo@anybuy.local',
      source_id: 'anybuy-demo-messenger-contact',
      message: 'Hi, can you check the status of my order?',
      assigned: true
    },
    {
      platform: 'whatsapp',
      inbox_name: 'Demo WhatsApp (local)',
      contact_name: 'WhatsApp Demo Customer',
      contact_email: 'whatsapp-demo@anybuy.local',
      source_id: 'anybuy-demo-whatsapp-contact',
      message: 'Hello, I need help updating my delivery address.',
      assigned: false
    }
  ].freeze

  def initialize(account:, user:)
    @account = account
    @user = user
  end

  def perform!
    DEMOS.each { |demo| create_demo_conversation(demo) }
  end

  private

  def create_demo_conversation(demo)
    inbox = demo_inbox(demo)
    contact_inbox = demo_contact_inbox(demo, inbox)
    conversation = demo_conversation(demo, inbox, contact_inbox)
    create_sample_message(demo, inbox, conversation, contact_inbox.contact)
  end

  def demo_inbox(demo)
    channel = @account.api_channels.find_or_create_by!(additional_attributes: channel_attributes(demo))
    @account.inboxes.find_or_create_by!(name: demo[:inbox_name]) do |record|
      record.channel = channel
      record.enable_auto_assignment = false
    end
  end

  def channel_attributes(demo)
    {
      'local_demo' => true,
      'demo_platform' => demo[:platform]
    }
  end

  def demo_contact_inbox(demo, inbox)
    ContactInboxWithContactBuilder.new(
      inbox: inbox,
      source_id: demo[:source_id],
      hmac_verified: false,
      contact_attributes: { name: demo[:contact_name], email: demo[:contact_email] }
    ).perform
  end

  def demo_conversation(demo, inbox, contact_inbox)
    inbox.inbox_members.find_or_create_by!(user: @user)
    inbox.conversations.find_or_create_by!(
      contact: contact_inbox.contact,
      contact_inbox: contact_inbox
    ) do |record|
      record.account = @account
      record.assignee = @user if demo[:assigned]
      record.status = :open
    end
  end

  def create_sample_message(demo, inbox, conversation, contact)
    conversation.messages.find_or_create_by!(
      content: demo[:message],
      message_type: :incoming,
      sender: contact
    ) do |message|
      message.account = @account
      message.inbox = inbox
    end
  end
end
