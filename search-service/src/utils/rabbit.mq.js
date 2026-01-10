const rabbitMq = require("amqplib");
const { deleteEvent, addEvent } = require("./eventHandler");

const EXCHANGE_VAL = "cloudauthupload";
let channel = null;
let connection = null;

const connectMQ = async () => {
  try {
    connection = await rabbitMq.connect(process.env.rabbit_url);
    channel = await connection.createChannel();
    return channel;
  } catch (error) {
    console.log(error.message);
  }
};

async function PublishEvent(routingKey, srcKey) {
  if (!channel) await connectMQ();
  const { queue } = await channel.assertQueue(routingKey, { durable: true });
  await channel.bindQueue(queue, EXCHANGE_VAL, srcKey);

  channel.consume(queue, async (msg) => {
    if (msg) {
      const payload = await JSON.parse(msg.content.toString());
      if (srcKey === "post.delete") {
        deleteEvent(payload);
      } else {
        addEvent(payload);
      }
      channel.ack(msg);
    } else {
      console.log("something went wrong in rabbitMQ");
    }
  });
}

module.exports = { PublishEvent, connectMQ };
