const amqplib = require("amqplib");
const logger = require("./logger");

const EXCHANGE_NAME = "cloudauthupload";
const topic = "topic";
let channel = undefined;
let connection = undefined;

async function connectionMQ() {
  try {
    connection = await amqplib.connect(process.env.rabbit_url);
    channel = await connection.createChannel();
    channel.assertExchange(EXCHANGE_NAME, topic, {
      durable: false,
    });

    logger.info("channel created successfully");
    return channel;
  } catch (error) {
    logger.error("error occurred while creating channel");
    process.exit(1);
  }
}

async function addMedia(routingKey, value) {
  try {
    if (!channel) {
      await connectionMQ();
    }
    const payload = JSON.stringify(value);
    await channel.publish(EXCHANGE_NAME, routingKey, Buffer.from(payload));
    console.log("add media event publish successfully");
  } catch (error) {}
}

async function ListenEvent(routingKey, serviceKey, cb) {
  try {
    if (!channel) {
      await connectionMQ();
    }
    const { queue } = await channel.assertQueue(routingKey, { durable: true });
    await channel.bindQueue(queue, EXCHANGE_NAME, serviceKey);
    logger.warn("consumer queue bind successfully");

    channel.consume(queue, async (msg) => {
      if (msg) {
        const payload = await JSON.parse(msg.content.toString());
        cb(payload);
        channel.ack(msg);
      } else {
        console.log("no message published");
      }
    });
  } catch (error) {
    logger.error("error occurred while implement rabbit mq consumer side");
  }
}

module.exports = { ListenEvent, connectionMQ, addMedia };
